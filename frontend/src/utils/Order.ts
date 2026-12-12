import type Record from "Types/Record"

export type Attribute<K extends string = string> = {
  key: K
  getValue: (rec: Record) => string | number
}

const attributes = {
  artists: {
    key: "artists",
    getValue: rec =>
      rec.artists
        .map(
          (artist, index) =>
            artist.artist.name + (index < rec.artists.length - 1 ? " " + artist.delimiter : "")
        )
        .join(" "),
  },
  name: {
    key: "name",
    getValue: rec => rec.name,
  },
  year: {
    key: "year",
    getValue: rec => rec.year || 0,
  },
  formats: {
    key: "formats",
    getValue: rec => rec.formats && rec.formats.map(f => f.name).join(" "),
  },
  genres: {
    key: "genres",
    getValue: rec => rec.genres && rec.genres.join(" "),
  },
  price: {
    key: "price",
    getValue: rec => (rec.price || 0),
  },
  addedDate: {
    key: "addedDate",
    getValue: rec => rec.addedDate || "",
  },
  id: {
    key: "id",
    getValue: rec => rec.id,
  },
} satisfies { [K in string]: Attribute<K>}

export type AttributeKey = keyof typeof attributes

export type Order = {
  attribute: AttributeKey
  reverse: boolean
}

export default {
  attributes: attributes,
  run:
    ({ attribute, reverse }: Order): (col: Record[]) => Record[] =>
    col =>
      col.sort(
        (recA, recB) =>
          (reverse ? -1 : 1) *
          (attributes[attribute].getValue(recA) > attributes[attribute].getValue(recB)
            ? 1
            : attributes[attribute].getValue(recA) < attributes[attribute].getValue(recB)
            ? -1
            : 0)
      ),
  validate: (orders: unknown): Order[] => {
    if (!Array.isArray(orders)) {
      throw new Error("Order syntax error: expected an array");
    }
    if (
      orders.every(
        o => o.attribute && o.attribute in attributes && o.reverse !== undefined
      )
    ) {
      return orders
    } else {
      throw new Error("Order syntax error")
    }
  },
}
