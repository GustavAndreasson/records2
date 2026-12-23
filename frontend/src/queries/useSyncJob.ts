import { useEffect } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import api from "Api"
import { useAppStore } from "Store"

export interface SyncStatusResponse {
  jobKey: string
  status: "idle" | "queued" | "running" | "done" | "error"
  progress: Record<string, number>
}

export const useSyncJobQuery = () => {
  const queryClient = useQueryClient()
  const activeSyncJob = useAppStore(state => state.activeSyncJob)
  const setActiveSyncJob = useAppStore(state => state.setActiveSyncJob)

  const query = useQuery<SyncStatusResponse>({
    queryKey: ["syncStatus", activeSyncJob?.type, activeSyncJob?.target],
    enabled: Boolean(activeSyncJob),
    queryFn: async () => {
      const res = await api.getSyncStatus(activeSyncJob!.type, activeSyncJob!.target)
      if (!res.ok) throw new Error(res.statusText)
      return res.json()
    },
    refetchInterval: data =>
      data && (data.status === "queued" || data.status === "running") ? 1000 : false,
  })

  useEffect(() => {
    const status = query.data?.status
    if (!activeSyncJob || (status !== "done" && status !== "error")) return

    if (activeSyncJob.type === "collection") {
      queryClient.invalidateQueries({ queryKey: ["collection", activeSyncJob.target] })
    } else {
      queryClient.invalidateQueries({
        queryKey: ["artistCollection", Number(activeSyncJob.target)],
      })
    }
    setActiveSyncJob(null)
  }, [query.data?.status, activeSyncJob, queryClient, setActiveSyncJob])

  return query
}