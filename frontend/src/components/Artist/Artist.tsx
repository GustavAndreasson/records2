import React from "react"
import { useAppStore } from "Store"
import { fixArtistName } from "Utils/Helpers"
import ArtistType from "Types/Artist"
import "./Artist.scss"

interface ArtistProps {
  artist: ArtistType
  anv?: string
  active?: boolean
}

const Artist = ({ artist, anv = "", active = true }: ArtistProps) => {
  const showArtist = useAppStore(state => state.showArtist)

  return (
    <span
      className={"artist" + (!active ? " inactive" : "")}
      onClick={e => {
        e.stopPropagation()
        showArtist(artist)
      }}
    >
      {anv || fixArtistName(artist.name)}
    </span>
  )
}

export default Artist
