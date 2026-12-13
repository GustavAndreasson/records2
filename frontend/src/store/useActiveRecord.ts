import { useAppStore } from "Store"
import {useShallow} from "zustand/react/shallow"
import {useArtistCollectionQuery, useCollectionQuery} from "Queries"

const useActiveRecord = () => {
  const { activeRecordId, discogsUsername, artistId, viewArtistCollection } = useAppStore(
    useShallow((state) => {
      if (!state.activeRecord) {
        return {
          activeRecordId: null,
          discogsUsername: null,
          artistId: null,
          viewArtistCollection: false,
        }
      }
      return {
        activeRecordId: state.activeRecord,
        discogsUsername: state.discogsUsername,
        artistId: state.viewArtistCollection && state.activeArtist ? state.activeArtist.id : null,
        viewArtistCollection: state.viewArtistCollection,
      }
    })
  )

  const { data: collection } = useCollectionQuery(
    activeRecordId && !viewArtistCollection ? discogsUsername : ""
  )
  const { data: artistCollection } = useArtistCollectionQuery(
    activeRecordId && viewArtistCollection ? artistId : null
  )

  if (!activeRecordId) return null
  const col = viewArtistCollection ? artistCollection : collection
  return col?.[activeRecordId] ?? null
}

export default useActiveRecord