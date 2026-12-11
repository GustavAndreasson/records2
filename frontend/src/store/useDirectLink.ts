import {useAppStore } from "Store"
import {useMemo} from "react";
import qs from "query-string";

const useDirectLink = () => {
  const discogsUsername = useAppStore(state => state.discogsUsername)
  const orders = useAppStore(state => state.orders)
  const filters = useAppStore(state => state.filters)
  const activeArtist = useAppStore(state => state.activeArtist)
  const activeRecord = useAppStore(state => state.activeRecord)
  const viewArtistCollection = useAppStore(state => state.viewArtistCollection)

  const query: Record<string, string> = {}
  if (discogsUsername) query["u"] = discogsUsername
  if (orders) query["o"] = JSON.stringify(orders)
  if (filters) query["f"] = JSON.stringify(filters)
  if (activeArtist) query["a"] = JSON.stringify(activeArtist.id)
  if (activeRecord) query["r"] = JSON.stringify(activeRecord)
  if (viewArtistCollection) query["va"] = JSON.stringify(viewArtistCollection)

  return useMemo(() => {
    return window.location.protocol + "//" + window.location.host + "?" + qs.stringify(query)
  }, [discogsUsername, orders, filters, activeArtist, viewArtistCollection])
}

export default useDirectLink