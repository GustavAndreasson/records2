import React, { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import AutoSuggest from "react-autosuggest"
import { useAppStore } from "Store"
import api from "Api"
import Artist from "Types/Artist"
import "./ArtistInput.scss"

const ArtistInput = () => {
  const { t } = useTranslation()
  const showArtist = useAppStore(state => state.showArtist)
  const setViewArtistCollection = useAppStore(state => state.setViewArtistCollection)

  const [artistList, setArtistList] = useState<Artist[]>([])
  const [artist, setArtist] = useState<Artist | null>(null)
  const [artistName, setArtistName] = useState("")
  const [artistQuery, setArtistQuery] = useState("")

  useEffect(() => {
    let active = true
    const getList = async () => {
      try {
        const response = await api.getArtistAutocomplete(artistQuery, 8)
        const json: Artist[] = await response.json()
        if (!active) return
        setArtistList(json)
        setArtist(
          artistName
            ? json.find(item => item.name.toLowerCase().startsWith(artistName.toLowerCase())) || null
            : null
        )
      } catch (error) {
        if (active) console.log(error)
      }
    }
    setArtistList([])
    if (artistQuery.length > 1) {
      getList()
    }
    return () => {
      active = false
    }
  }, [artistQuery, artistName])

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (artist) {
      showArtist(artist)
      setViewArtistCollection(true)
    }
  }

  return (
    <form className="artist-input" onSubmit={handleSubmit}>
      <i className="fas fa-guitar"></i>
      <AutoSuggest
        renderSuggestion={(item, { isHighlighted }) => (
          <div className={isHighlighted ? "highlight" : ""}>
            {item.name +
              (artistList.filter(a => a.name == item.name).length > 1 ? " (" + item.id + ")" : "")}
          </div>
        )}
        getSuggestionValue={item => item.name}
        onSuggestionsFetchRequested={({ value, reason }) =>
          reason === "input-changed" && setArtistQuery(value)
        }
        onSuggestionsClearRequested={() => {
          setArtistList([])
          setArtistQuery("")
        }}
        onSuggestionSelected={(_e, { suggestion, suggestionValue }) => {
          setArtistQuery(suggestionValue)
          setArtist(suggestion)
        }}
        suggestions={artistList}
        inputProps={{
          placeholder: t("settings.artist"),
          value: artistName,
          onChange: (_e, { newValue }) => {
            setArtistName(newValue || "")
            setArtist(
              newValue
                ? artistList.find(item =>
                    item.name.toLowerCase().startsWith(newValue.toLowerCase())
                  ) || null
                : null
            )
          },
        }}
        highlightFirstSuggestion={true}
        alwaysRenderSuggestions={false}
      />
      <button type="submit" disabled={!artist}>
        {t("common.ok")}
      </button>
    </form>
  )
}

export default ArtistInput
