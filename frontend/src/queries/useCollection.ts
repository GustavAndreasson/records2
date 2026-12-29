import {useQuery, useMutation, useQueryClient, QueryClient} from "@tanstack/react-query"
import api from "Api"
import { useAppStore } from "Store"
import Collection, { PaginatedCollection } from "Types/Collection"

export const fetchCollection = async (
  username: string,
  queryClient: QueryClient,
  onProgress: (percentage: number) => void): Promise<Collection | null> =>
{
  if (!username) return null
  let page: number | null = 1
  let json: PaginatedCollection

  const existing = queryClient?.getQueryData<Collection>(["collection", username])
  let collection: Collection = existing ? { ...existing } : {}
  const fetchedIds = new Set<number>()

  if (onProgress) onProgress(0)

  do {
    const response = await api.getCollection(username, page)
    if (!response.ok) {
      throw new Error(response.statusText)
    }
    json = await response.json()

    if (json.syncStatus === "queued" || json.syncStatus === "running") {
      useAppStore.getState().setActiveSyncJob({
        type: "collection",
        target: username,
      })
      return existing ?? null
    }

    if (json.data) {
      Object.keys(json.data).forEach(id => fetchedIds.add(Number(id)))
      collection = { ...collection, ...json.data }

      if (queryClient) {
        queryClient.setQueryData(["collection", username], collection)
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
        queryClient.setQueryData(["collection", username], collection)
      }
    }
  }

  return collection
}

export const useCollectionQuery = (username: string, options = {}) => {
  const queryClient = useQueryClient()
  const updateProgress = useAppStore(state => state.updateProgress)
  const isSyncingThisCollection = useAppStore(
    state =>
      state.activeSyncJob?.type === "collection" &&
      state.activeSyncJob?.target === username
  )
  return useQuery({
    queryKey: ["collection", username],
    queryFn: () => fetchCollection(username, queryClient, percentage => {
      updateProgress({ load: percentage })
    }),
    enabled: Boolean(username) && !isSyncingThisCollection,
    ...options,
  })
}

export const useUpdateCollectionMutation = (username: string) => {
  return useMutation({
    mutationKey: ["collection", username],
    mutationFn: async () => {
      const response = await api.updateCollection(username)
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      return response.json()
    },
    onSuccess: (_data) => {
      useAppStore.getState().setActiveSyncJob({
        type: "collection",
        target: username,
      })
    },
  })
}
