import React, { Fragment } from "react"
import Artist from "Components/Artist"
import { ArtistRelation } from "Types/Record"

interface ArtistsProps {
    value: ArtistRelation[]
}

const Artists = ({ value }: ArtistsProps) =>
  value &&
  value.map((artist, index) => (
    <Fragment key={artist.artist.id}>
      <Artist artist={artist.artist} anv={artist.anv || ""} />
      {index < value.length - 1 && " " + artist.delimiter + " "}
    </Fragment>
  ))
export default Artists
