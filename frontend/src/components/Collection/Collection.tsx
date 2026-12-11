import React, { useEffect } from "react"
import { forceCheck } from "react-lazyload"
import { useAppStore, useFilteredOrderedCollection } from "Store"
import Record from "./Record"
import GridHeader from "./GridHeader"
import "./Collection.scss"

const Collection = () => {
  const gridView = useAppStore(state => state.gridView)
  const orderedFilteredCollection = useFilteredOrderedCollection()

  useEffect(() => {
    forceCheck()
  }, [orderedFilteredCollection])

  return (
    orderedFilteredCollection && (
      <div className={"collection" + (gridView ? " grid-view" : "")}>
        {gridView && <GridHeader />}
        {orderedFilteredCollection.map(rec => (
          <Record rec={rec} key={rec.id} />
        ))}
      </div>
    )
  )
}

export default Collection
