import { createSelector } from "reselect"
import FilterUtil, { Filter } from "Utils/Filter"
import OrderUtil, { Order} from "Utils/Order"
import Persistent from "Utils/Persistent"
import type Collection from "Types/Collection"
import type Record from "Types/Record"
import type Artist from "Types/Artist"

interface filterAndOrderCollection {
  collection: Collection | null
  artistCollection: Collection | null
  viewArtistCollection: boolean
  rate: number
  orders: Order[]
  filters: Filter[]
  activeArtist: Artist | null
  searchQuery: string
}

export const filterAndOrderCollection = ({
  collection,
  artistCollection,
  viewArtistCollection = false,
  rate = 1,
  orders = [],
  filters = [],
  activeArtist = null,
  searchQuery = "",
}: filterAndOrderCollection): Record[] | null => {
  const currentCollection = viewArtistCollection ? artistCollection : collection
  if (!currentCollection) {
    return null
  }
  const records = Object.values(currentCollection)
  const filterRecord = (rec: Record) =>
    (!activeArtist ||
      viewArtistCollection ||
      (rec.artists && rec.artists.map((artist) => artist.artist.id).includes(activeArtist.id)) ||
      (rec.tracks &&
        rec.tracks.some(
          (track) =>
            track.artists &&
            track.artists.map((artist) => artist.artist.id).includes(activeArtist.id)
        )) ||
      (activeArtist.members &&
        activeArtist.members.some(
          (member) =>
            (rec.artists && rec.artists.map((artist) => artist.artist.id).includes(member.artist.id)) ||
            (rec.tracks &&
              rec.tracks.some(
                (track) =>
                  track.artists &&
                  track.artists.map((artist) => artist.artist.id).includes(member.artist.id)
              ))
        )) ||
      (activeArtist.groups &&
        activeArtist.groups.some(
          (group) =>
            (rec.artists && rec.artists.map((artist) => artist.artist.id).includes(group.artist.id)) ||
            (rec.tracks &&
              rec.tracks.some(
                (track) =>
                  track.artists &&
                  track.artists.map((artist) => artist.artist.id).includes(group.artist.id)
              ))
        ))) &&
    (searchQuery === "" ||
      (rec.name && rec.name.toLowerCase().indexOf(searchQuery.toLowerCase()) >= 0) ||
      (rec.artists &&
        rec.artists
          .map((artist) => artist.artist.name)
          .join()
          .toLowerCase()
          .indexOf(searchQuery.toLowerCase()) >= 0)) &&
    (!filters ||
      filters.every((filter) =>
        FilterUtil.run(filter)({ ...rec, price: rec.price && rate && rec.price * rate })
      ))

  return (orders || [])
    .concat({ attribute: "id", reverse: false } as Order)
    .reduceRight(
      (col: Record[], order) => OrderUtil.run(order)(col),
      records
    )
    .reduce((col: Record[], rec) => (filterRecord(rec) ? col.concat(rec) : col), [])
}

export const selectFilteredCollection = createSelector(
  [
    (options: filterAndOrderCollection) => options.collection,
    (options: filterAndOrderCollection) => options.artistCollection,
    (options: filterAndOrderCollection) => options.viewArtistCollection,
    (options: filterAndOrderCollection) => options.rate,
    (options: filterAndOrderCollection) => options.orders,
    (options: filterAndOrderCollection) => options.filters,
    (options: filterAndOrderCollection) => options.activeArtist,
    (options: filterAndOrderCollection) => options.searchQuery,
  ],
  (collection, artistCollection, viewArtistCollection, rate, orders, filters, activeArtist, searchQuery) =>
    filterAndOrderCollection({
      collection, artistCollection, viewArtistCollection, rate, orders, filters, activeArtist, searchQuery,
    })
)

export const getCollectionStats = (orderedFilteredCollection: Record[] | null, rate: number) => {
  if (!orderedFilteredCollection || !rate) {
    return null
  }
  const priceSum =
    rate *
    orderedFilteredCollection.reduce(
      (sum, rec) => sum + (rec.price || 0),
      0
    )
  const pricedRecords = orderedFilteredCollection.filter((rec) => rec.price)
  return {
    qty: orderedFilteredCollection.length,
    sum: priceSum.toFixed(2),
    avg: pricedRecords.length > 0 ? (priceSum / pricedRecords.length).toFixed(2) : "0.00",
  }
}

interface getDirectLinkProps {
  discogsUsername: string
  orders: Order[]
  filters: Filter[]
  activeArtist: Artist | null
  viewArtistCollection: boolean
}

export const getDirectLink = ({
  discogsUsername,
  orders,
  filters,
  activeArtist,
  viewArtistCollection,
}: getDirectLinkProps) => {
  return Persistent.query({
    discogsUsername,
    orders,
    filters,
    activeArtist,
    viewArtistCollection,
  })
}

export const getActiveRecord = (
  collection: Collection | null,
  artistCollection: Collection | null,
  viewArtistCollection: boolean,
  activeRecordId: number | null): Record | null => {
  if (!activeRecordId) return null
  const col = viewArtistCollection ? artistCollection : collection
  return col && activeRecordId in col ? (col[activeRecordId] || null) : null
}
