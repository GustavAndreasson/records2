import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "Api"
import Record from "Types/Record"
import Collection from "Types/Collection"

export const fetchRecord = async (recordId: number | null): Promise<Record | null> => {
  if (!recordId) return null
  const response = await api.getRecord(recordId)
  if (!response.ok) {
    throw new Error(response.statusText)
  }
  return response.json()
}

export const useRecordQuery = (recordId: number | null, options = {}) => {
  return useQuery({
    queryKey: ["record", recordId],
    queryFn: () => fetchRecord(recordId),
    enabled: Boolean(recordId),
    ...options,
  })
}

export const useRecordMutation = (recordId: number | null) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      if (!recordId) return null
      const response = await api.updateRecord(recordId)
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      return response.json()
    },
    onSuccess: (updatedRecord) => {
      if (!recordId) return null
      const targetId = recordId
      queryClient.setQueryData(["record", targetId], updatedRecord)

      // Update in collection queries if present
      queryClient.setQueriesData({ queryKey: ["collection"] }, (oldCollection: Collection | undefined) => {
        if (!oldCollection || !oldCollection[targetId]) return oldCollection
        return {
          ...oldCollection,
          [targetId]: {
            ...updatedRecord,
            addedDate: oldCollection[targetId].addedDate,
          },
        }
      })

      // Update in artist collection queries if present
      queryClient.setQueriesData({ queryKey: ["artistCollection"] }, (oldArtistCollection: Collection | undefined) => {
        if (!oldArtistCollection || !oldArtistCollection[targetId]) return oldArtistCollection
        return {
          ...oldArtistCollection,
          [targetId]: updatedRecord,
        }
      })
    },
  })
}
