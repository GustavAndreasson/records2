import {useAppStore } from "Store"
import qs from "query-string"

const useDirectLink = () => {
  const discogsUsername = useAppStore(state => state.discogsUsername)
  const orders = useAppStore(state => state.orders)
  const filters = useAppStore(state => state.filters)
  const activeArtist = useAppStore(state => state.activeArtist)
  const activeRecord = useAppStore(state => state.activeRecord)
  const viewArtistCollection = useAppStore(state => state.viewArtistCollection)

  const query: Record<string, string> = {}
  if (discogsUsername) query["u"] = discogsUsername
  if (orders.length) query["o"] = JSON.stringify(orders)
  if (filters.length) query["f"] = JSON.stringify(filters)
  if (activeArtist) {
    query["a"] = JSON.stringify(activeArtist.id)
    query["va"] = JSON.stringify(viewArtistCollection)
  }
  if (activeRecord) query["r"] = JSON.stringify(activeRecord)

  const queryString = qs.stringify(query)
  const baseUrl = `${window.location.protocol}//${window.location.host}`

  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

export default useDirectLink