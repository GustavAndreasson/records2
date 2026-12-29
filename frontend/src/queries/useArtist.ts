import {useQuery, useMutation, useQueryClient, QueryClient} from "@tanstack/react-query"
import api from "Api"
import { useAppStore } from "Store"
import Artist from "Types/Artist"
import Collection, { PaginatedCollection } from "Types/Collection"

export const fetchArtist = async (artistId: number | null): Promise<Artist | null> => {
  if (!artistId) return null
  const response = await api.getArtist(artistId)
  if (!response.ok) {
    throw new Error(response.statusText)
  }
  return response.json()
}

export const fetchArtistReleases = async (
  artistId: number | null,
  queryClient: QueryClient,
  onProgress: (progress: number) => void)
  : Promise<Collection | null> =>
{
  if (!artistId) return null
  let page:number | null = 1
  let json:PaginatedCollection

  const existing = queryClient?.getQueryData<Collection>(["artistCollection", artistId])
  let collection: Collection = existing ? { ...existing } : {}
  const fetchedIds = new Set<number>()

  if (onProgress) onProgress(0)

  do {
    const response = await api.getArtistReleases(artistId, page)
    if (!response.ok) {
      throw new Error(response.statusText)
    }
    json = await response.json()

    if (json.syncStatus === "queued" || json.syncStatus === "running") {
      useAppStore.getState().setActiveSyncJob({
        type: "artist_releases",
        target: String(artistId),
      })
      return existing ?? null
    }

    if (json.data) {
      Object.keys(json.data).forEach(id => fetchedIds.add(Number(id)))
      collection = { ...collection, ...json.data }

      if (queryClient) {
        queryClient.setQueryData(["artistCollection", artistId], collection)
      }
    }
    if (onProgress && json.pagination?.pagecount) {
      onProgress(Math.round((page * 100) / json.pagination.pagecount))
    }
  } while ((page = json.pagination?.nextpage))

  if (existing) {
    let hasRemoved = false
    const pruned: Collection = {}
    for (const [id, record] of Object.entries(collection)) {
      const idNum = Number(id)
      if (fetchedIds.has(idNum)) {
        pruned[idNum] = record
      } else {
        hasRemoved = true
      }
    }
    if (hasRemoved) {
      collection = pruned
      if (queryClient) {
        queryClient.setQueryData(["artistCollection", artistId], collection)
      }
    }
  }

  return collection
}

export const useArtistQuery = (artistId: number| null, options = {}) => {
  return useQuery({
    queryKey: ["artist", artistId],
    queryFn: () => fetchArtist(artistId),
    enabled: Boolean(artistId),
    ...options,
  })
}

export const useArtistCollectionQuery = (artistId: number | null, options = {}) => {
  const queryClient = useQueryClient()
  const updateProgress = useAppStore(state => state.updateProgress)
  const isSyncingThisArtist = useAppStore(
    state =>
      state.activeSyncJob?.type === "artist_releases" &&
      state.activeSyncJob?.target === String(artistId)
  )
  return useQuery({
    queryKey: ["artistCollection", artistId],
    queryFn: () => fetchArtistReleases(artistId, queryClient, percentage => {
      updateProgress({ load: percentage })
    }),
    enabled: Boolean(artistId) && !isSyncingThisArtist,
    ...options,
  })
}

export const useUpdateArtistMutation = (artistId: number | null) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["artist", artistId],
    mutationFn: async () => {
      if (!artistId) {
        return
      }
      const response = await api.updateArtist(artistId)
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      return response.json()
    },
    onSuccess: (data: Artist) => {
      queryClient.setQueryData(["artist", artistId], data)
    },
  })
}

export const useUpdateArtistCollectionMutation = (artistId: number | null) => {
  return useMutation({
    mutationKey: ["artistCollection", artistId],
    mutationFn: async () => {
      if (!artistId) {
        return
      }
      const response = await api.updateArtistReleases(artistId)
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      return response.json()
    },
    onSuccess: (_data) => {
      useAppStore.getState().setActiveSyncJob({
        type: "artist_releases",
        target: String(artistId),
      })
    },
  })
}
