import { useAppStore } from "Store"
import { useCollectionQuery, useArtistCollectionQuery, useRateQuery } from "Queries"
import { selectFilteredCollection } from "Store/selectors"

const useFilteredOrderedCollection = () => {
  const discogsUsername = useAppStore(state => state.discogsUsername)
  const activeArtist = useAppStore(state => state.activeArtist)
  const viewArtistCollection = useAppStore(state => state.viewArtistCollection)
  const currency = useAppStore(state => state.currency)
  const orders = useAppStore(state => state.orders)
  const filters = useAppStore(state => state.filters)
  const searchQuery = useAppStore(state => state.searchQuery)

  const { data: collection } = useCollectionQuery(discogsUsername)
  const { data: artistCollection } = useArtistCollectionQuery(
    viewArtistCollection && activeArtist ? activeArtist.id : null
  )
  const { data: rate = 1 } = useRateQuery(currency)

  return selectFilteredCollection({
    collection: collection || null,
    artistCollection: artistCollection || null,
    viewArtistCollection,
    rate,
    orders,
    filters,
    activeArtist,
    searchQuery,
  })
}

export default useFilteredOrderedCollection