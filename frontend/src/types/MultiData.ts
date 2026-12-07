export type DataList = {
  artists: string[]
  labels: string[]
  releases: string[]
  masters: string[]
}

export type MultiDataItem = {
  id: number
  name: string
}

type MultiData = {
  artists: {[key: string]: MultiDataItem}
  labels: {[key: string]: MultiDataItem}
  releases: {[key: string]: MultiDataItem}
  masters: {[key: string]: MultiDataItem}
}

export default MultiData
