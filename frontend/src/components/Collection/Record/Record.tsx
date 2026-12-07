import React from "react"
import LazyLoad from "react-lazyload"
import { useAppStore } from "Store"
import { Artists, Formats, Genres, Price, Year } from "Components/Attributes"
import { fixArtistName } from "Utils/Helpers"
import type RecordType from "Types/Record"
import type { AttributeKey } from "Utils/Order"
import "./Record.scss"

interface RecordProps {
  rec: RecordType
}

const renderColumn = {
  artists: (rec: RecordType) => <Artists value={rec.artists} />,
  formats: (rec: RecordType) => <Formats value={rec.formats} />,
  genres: (rec: RecordType) => <Genres value={rec.genres} />,
  price: (rec: RecordType) => rec.price == null ? null : <Price value={Number(rec.price)} />,
  year: (rec: RecordType) => rec.year == null ? null : <Year value={rec.year} />,
  name: (rec: RecordType) => rec.name,
  id: (rec: RecordType) => rec.id,
  addedDate: (rec: RecordType) => rec.addedDate,
} satisfies Record<AttributeKey, (rec: RecordType) => React.ReactNode>

const Record = ({ rec }: RecordProps) => {
  const gridView = useAppStore(state => state.gridView)
  const gridColumns = useAppStore(state => state.gridColumns)
  const showRecord = useAppStore(state => state.showRecord)

  const artists = rec.artists
    ? rec.artists
        .map(
          (artist, index) =>
            (artist.anv || fixArtistName(artist.artist.name)) +
            (index < rec.artists.length - 1 ? " " + artist.delimiter : "")
        )
        .join(" ")
    : ""
  const format_classes = rec.formats
    ? rec.formats.map(f => "format-" + f.name.replace(/[^0-9a-zA-Z\-]/g, "_")).join(" ")
    : "format-none"

  return gridView ? (
    <div className="record-row" onClick={() => showRecord(rec)}>
      <div className="record-image">
        <LazyLoad offset={300} once>
          <img
            className="cover"
            src={rec.thumbnail || ""}
            alt={artists + " - " + rec.name}
            title={artists + " - " + rec.name}
          />
        </LazyLoad>
      </div>
      {gridColumns &&
        gridColumns.map(column => (
          <div className={`record-${column}`} key={column}>
            {renderColumn[column](rec)}
          </div>
        ))}
    </div>
  ) : (
    <div className={`record ${format_classes}`} onClick={() => showRecord(rec)}>
      <LazyLoad offset={300} once>
        <img
          className="cover"
          src={rec.thumbnail || ""}
          alt={artists + " - " + rec.name}
          title={artists + " - " + rec.name}
        />
      </LazyLoad>
    </div>
  )
}

export default React.memo(Record)
