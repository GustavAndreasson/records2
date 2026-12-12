import type Record from "Types/Record"

export type Compare<K extends string = string> = {
  name: string
  key: K
  func: (a: string | number, b: string | number) => boolean
}

export type Attribute<K extends string = string> = {
  key: K
  type: "date" | "text" | "number"
  compares: (Compare | undefined)[]
  getValues: (rec: Record) => (string | number)[]
}

const compares = {
  sub: {
    name: "\u2248",
    key: "sub",
    func: (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase().indexOf(b.toLowerCase()) >= 0,
  },
  eq: { name: "=", key: "eq", func: (a, b) => a === b },
  neq: { name: "\u2260", key: "neq", func: (a, b) => a !== b },
  seq: { name: "=", key: "seq", func: (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase() },
  sneq: { name: "\u2260", key: "sneq", func: (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() !== b.toLowerCase() },
  lt: { name: "<", key: "lt", func: (a, b) => a <= b },
  gt: { name: ">", key: "gt", func: (a, b) => a >= b },
} satisfies {[K in string]: Compare<K>}

const attributes = {
  name: {
    key: "name",
    type: "text",
    compares: (["seq", "sub", "sneq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => [rec.name],
  },
  artist: {
    key: "artist",
    type: "text",
    compares: (["seq", "sub", "sneq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec =>
      (rec.artists ? rec.artists.map(artist => artist.artist.name) : [])
        .concat(
          rec.artists
            ? rec.artists
                .map(
                  (artist, index) =>
                    artist.artist.name +
                    (index < rec.artists.length - 1 ? " " + artist.delimiter : "")
                )
                .join(" ")
            : []
        )
        .concat(
          rec.tracks
            ? rec.tracks
                .map(track =>
                  track.artists ? track.artists.map(artist => artist.artist.name) : []
                )
                .flat()
            : []
        ),
  },
  track: {
    key: "track",
    type: "text",
    compares: (["seq", "sub"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => (rec.tracks ? rec.tracks.map(track => track.name) : []),
  },
  formats: {
    key: "formats",
    type: "text",
    compares: (["seq", "sub", "sneq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => (rec.formats ? rec.formats.map(f => f.name) : [""]),
  },
  genres: {
    key: "genres",
    type: "text",
    compares: (["seq", "sub", "sneq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => rec.genres || [],
  },
  year: {
    key: "year",
    type: "number",
    compares: (["gt", "lt", "eq", "neq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => [rec.year || 0],
  },
  price: {
    key: "price",
    type: "number",
    compares: (["gt", "lt", "eq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => [rec.price || 0],
  },
  addedDate: {
    key: "addedDate",
    type: "date",
    compares: (["gt", "lt", "eq", "neq"] satisfies CompareKey[]).map(cmp => compares[cmp]),
    getValues: rec => [rec.addedDate || ""],
  },
} satisfies {[K in string]: Attribute<K>}

export type CompareKey = keyof typeof compares

export type AttributeKey = keyof typeof attributes

export type Filter = {
  attribute: AttributeKey
  compare: CompareKey
  value: string | number
}

const isAttributeKey = (key: unknown): key is AttributeKey =>
  typeof key === "string" && key in attributes

const isCompareKey = (key: unknown): key is CompareKey =>
  typeof key === "string" && key in compares

export default {
  attributes: attributes,
  compares: compares,
  run:
    ({ attribute, compare, value }: Filter): (rec: Record) => boolean =>
    rec =>
      compare === "sneq" || compare === "neq"
        ? attributes[attribute]
            .getValues(rec)
            .every(recVal => compares[compare].func(recVal, value))
        : attributes[attribute]
            .getValues(rec)
            .some(recVal => compares[compare].func(recVal, value)),
  validate: (filters: unknown) => {
    if (!Array.isArray(filters)) {
      throw new Error("Filter syntax error: expected an array");
    }
    if (
      filters.every(
        (f): f is Filter => {
          if (typeof f !== "object" || f === null) return false;
          const attr = (f as Filter).attribute;
          const compare = (f as Filter).compare;
          const value = (f as Filter).value;

          if (!isAttributeKey(attr)) return false
          if (!isCompareKey(compare)) return false
          if (value === undefined) return false

          return  attributes[attr].compares.some((c) => c.key === compare)
        }
      )
    ) {
      return filters
    } else {
      throw new Error("Filter syntax error")
    }
  },
}
