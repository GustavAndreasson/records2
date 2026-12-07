import React, {Fragment, useState, useEffect, JSX} from "react"
import Artist from "Components/Artist"
import api from "Api"
import MultiData, { DataList, MultiDataItem } from "Types/MultiData"
import ArtistType from "Types/Artist"
import "./Description.scss"

interface DescriptionProps {
  description: string
}

const Description = ({ description }: DescriptionProps) => {
  const [artists, setArtists] = useState<{[key: string]: MultiDataItem}>({})
  const [labels, setLabels] = useState<{[key: string]: MultiDataItem}>({})
  const [releases, setReleases] = useState<{[key: string]: MultiDataItem}>({})
  const [masters, setMasters] = useState<{[key: string]: MultiDataItem}>({})
  let newArtists: string[] = []
  let newLabels: string[] = []
  let newReleases: string[] = []
  let newMasters: string[] = []

  useEffect(() => {
    const fetchData = async (dataList: DataList) => {
      const response = await api.getMultipleData(dataList)
      if (response.ok) {
        const data: MultiData = await response.json()
        data.artists && setArtists({ ...artists, ...data.artists })
        data.labels && setLabels({ ...labels, ...data.labels })
        data.releases && setReleases({ ...releases, ...data.releases })
        data.masters && setMasters({ ...masters, ...data.masters })
      } else  {
        console.error(response.statusText)
      }
    }
    if (newArtists.length || newLabels.length || newReleases.length || newMasters.length) {
      fetchData({
        artists: newArtists,
        labels: newLabels,
        releases: newReleases,
        masters: newMasters,
      })
    }
  }, [description])

  type Tag = {
    nesting: boolean
    generate: (node: Node) => JSX.Element | null
  }

  const tags = {
    a: {
      nesting: false,
      generate: node => {
        if (artists[node.value]) {
          return <Artist artist={artists[node.value] as ArtistType} />
        }
        newArtists.push(node.value)
        return <span className="dataitem">{node.value}</span>
      },
    },
    b: { nesting: true, generate: node => <b>{generate(node.children || [])}</b> },
    br: { nesting: false, generate: _ => <br /> },
    g: {
      nesting: false,
      generate: node => <span className="dataitem">{"RSG §" + node.value}</span>,
    },
    i: { nesting: true, generate: node => <i>{generate(node.children || [])}</i> },
    l: {
      nesting: false,
      generate: node => {
        const label = labels[node.value]
        if (label) {
          return <span className="dataitem">{label.name}</span>
        }
        newLabels.push(node.value)
        return <span className="dataitem">{node.value}</span>
      },
    },
    m: {
      nesting: false,
      generate: node => {
        const master = masters[node.value]
        if (master) {
          return <span className="dataitem">{master.name}</span>
        }
        newMasters.push(node.value)
        return <span className="dataitem">{node.value}</span>
      },
    },
    r: {
      nesting: false,
      generate: node => {
        const release = releases[node.value]
        if (release) {
          return <span className="dataitem">{release.name}</span>
        }
        newReleases.push(node.value)
        return <span className="dataitem">{node.value}</span>
      },
    },
    s: { nesting: true, generate: node => <s>{generate(node.children || [])}</s> },
    u: { nesting: true, generate: node => <u>{generate(node.children || [])}</u> },
    url: {
      nesting: true,
      generate: node => (
        <a href={node.value} target="_blank" rel="noreferrer">
          {generate(node.children || [])}
        </a>
      ),
    },
    text: { nesting: false, generate: _ => null },
  } satisfies {[K in string]: Tag}

  type NodeType = keyof typeof tags

  type Node = {
    type: NodeType
    value: string
    children?: Node[]
  }

  const tokenize = (str: string): string[] => str.match(/[^\[\n]+|\[[^\]]+]|\n/g)?.map(t => (t === "\n" ? "[br]" : t)) || []

  const parse = (tokens: string[]): Node[] => {
    let nodes: Node[] = []
    let children: string[] = []
    let type: string = ""
    let value = ""
    let eating = false
    tokens.forEach(token => {
      if (eating) {
        if (token.toLowerCase() === "[/" + type + "]") {
          nodes.push({ type: type as NodeType, value: value, children: parse(children) })
          eating = false
          children = []
        } else {
          children.push(token)
        }
      } else {
        const matches = (token.match(/\[([a-zA-Z]+)=?([^\]]*)]/) || []).slice(1, 3)
        type = matches[0]?.toLowerCase() || ""
        value = matches[1] || "";
        if (type in tags) {
          if (tags[type as NodeType].nesting) {
            eating = true
          } else {
            nodes.push({ type: type as NodeType, value: value })
          }
        } else {
          nodes.push({ type: "text", value: token })
        }
      }
    })
    if (eating) {
      nodes.push({ type: type as NodeType, value: value, children: parse(children) })
    }
    return nodes
  }

  const generate = (nodes: Node[]): React.ReactNode =>
    nodes.map((node, i) => (
      <Fragment key={i}>
        {node.type === "text" ? node.value : tags[node.type].generate(node)}
      </Fragment>
    ))

  return <div className="description">{generate(parse(tokenize(description)))}</div>
}

export default Description
