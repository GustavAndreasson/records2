import { useAppStore, useFilteredOrderedCollection } from "Store"
import { useRateQuery } from "Queries"

const useCollectionStats = () => {
  const filteredOrderedCollection = useFilteredOrderedCollection()
  const currency = useAppStore((state) => state.currency)
  const { data: rate } = useRateQuery(currency)

  if (!filteredOrderedCollection || !rate) return null

  const priceSum =
    rate *
    filteredOrderedCollection.reduce(
      (sum, rec) => sum + (rec.price || 0),
      0
    )
  const pricedRecords = filteredOrderedCollection.filter((rec) => rec.price)

  return {
    qty: filteredOrderedCollection.length,
    sum: priceSum.toFixed(2),
    avg: pricedRecords.length > 0 ? (priceSum / pricedRecords.length).toFixed(2) : "0.00",
  }
}

export default useCollectionStats