import { useQuery } from "@tanstack/react-query"
import api from "Api"
import Rate from "Types/Rate"

export const fetchRate = async (currency: string): Promise<Rate> => {
  if (!currency) return { currency: "", rate: 0 }
  const response = await api.getRate(currency)
  if (!response.ok) {
    throw new Error(response.statusText)
  }
  const json = await response.json()
  return json.rate || 0
}

export const useRateQuery = (currency: string, options = {}) => {
  return useQuery({
    queryKey: ["rate", currency],
    queryFn: () => fetchRate(currency),
    enabled: Boolean(currency),
    ...options,
  })
}
