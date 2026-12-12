import { useAppStore } from "Store"
import {useArtistCollectionQuery, useCollectionQuery} from "Queries"

const useActiveRecord = () => {
  const activeRecordId = useAppStore(state => state.activeRecord)
  const discogsUsername = useAppStore(state => state.discogsUsername)
  const activeArtist = useAppStore(state => state.activeArtist)
  const viewArtistCollection = useAppStore(state => state.viewArtistCollection)

  const { data: collection } = useCollectionQuery(discogsUsername)
  const { data: artistCollection } = useArtistCollectionQuery(
    viewArtistCollection && activeArtist ? activeArtist.id : null
  )

  if (!activeRecordId) return null
  const col = viewArtistCollection ? artistCollection : collection
  return col && activeRecordId in col ? (col[activeRecordId] || null) : null
}

export default useActiveRecord