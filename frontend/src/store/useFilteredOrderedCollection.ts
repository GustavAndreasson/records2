import { useMemo } from "react"
import { useShallow } from "zustand/react/shallow"
import { useAppStore } from "Store"
import { useCollectionQuery, useArtistCollectionQuery, useRateQuery } from "Queries"
import type RecordType from "Types/Record"
import FilterUtil from "Utils/Filter"
import OrderUtil, { type Order } from "Utils/Order"

const useFilteredOrderedCollection = () => {
  const { discogsUsername, orders, filters, searchQuery, activeArtist, viewArtistCollection, currency } = useAppStore(
    useShallow((state) => ({
      discogsUsername: state.discogsUsername,
      orders: state.orders,
      filters: state.filters,
      searchQuery: state.searchQuery,
      activeArtist: state.activeArtist,
      viewArtistCollection: state.viewArtistCollection,
      currency: state.currency,
    }))
  )

  const { data: collection } = useCollectionQuery(!viewArtistCollection ? discogsUsername : "")
  const { data: artistCollection } = useArtistCollectionQuery(
    viewArtistCollection && activeArtist ? activeArtist.id : null
  )
  const { data: rate = 1 } = useRateQuery(currency)

  return useMemo(() => {
    const currentCollection = viewArtistCollection ? artistCollection : collection
    if (!currentCollection) {
      return null
    }
    const records = Object.values(currentCollection)
    const filterRecord = (rec: RecordType) =>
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
          FilterUtil.run(filter)({...rec, price: rec.price && rate && rec.price * rate})
        ))

    return (orders || [])
      .concat({attribute: "id", reverse: false} as Order)
      .reduceRight(
        (col: RecordType[], order) => OrderUtil.run(order)(col),
        records
      )
      .reduce((col: RecordType[], rec) => (filterRecord(rec) ? col.concat(rec) : col), [])
  }, [activeArtist, artistCollection, collection, viewArtistCollection, filters, orders, rate, searchQuery])
}

export default useFilteredOrderedCollection