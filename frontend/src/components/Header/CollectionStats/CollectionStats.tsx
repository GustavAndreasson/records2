import React, { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { useAppStore, useFilteredOrderedCollection } from "Store"
import { useRateQuery } from "Queries"
import { getCollectionStats } from "Store/selectors"
import "./CollectionStats.scss"

const CollectionStats = () => {
  const { t } = useTranslation()
  const currency = useAppStore(state => state.currency)

  const { data: rate = 1 } = useRateQuery(currency)

  const filtered = useFilteredOrderedCollection()
  const collectionStats = useMemo(() => getCollectionStats(filtered, rate), [filtered, rate])

  return (
    collectionStats && (
      <div className="collection-stats">
        <div className="counter">{t("header.collectionstats.counter") + collectionStats.qty}</div>
        <div className="price-sum">{t("header.collectionstats.sum") + collectionStats.sum}</div>
        <div className="price-avg">{t("header.collectionstats.avg") + collectionStats.avg}</div>
      </div>
    )
  )
}

export default CollectionStats
