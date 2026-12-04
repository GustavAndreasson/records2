import { QueryClient } from "@tanstack/react-query"

export const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 24 * 60 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
})

export default queryClient
