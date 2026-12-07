import React from "react"
import { useTranslation } from "react-i18next"
import { useAppStore } from "Store"
import { AttributeKey } from "Utils/Order"
import "./GridHeader.scss"

const GridHeader = () => {
  const { t } = useTranslation()
  const gridColumns = useAppStore(state => state.gridColumns)
  const currency = useAppStore(state => state.currency)
  const orders = useAppStore(state => state.orders)
  const setOrders = useAppStore(state => state.setOrders)

  const switchOrder = (order: AttributeKey) => {
    const existing = orders.find(o => o.attribute === order)
    if (existing) {
      if (existing.reverse) {
        setOrders(orders.filter(o => o.attribute !== order))
      } else {
        setOrders(
          orders.map(o =>
            o.attribute === order ? { attribute: order, reverse: true } : o
          )
        )
      }
    } else {
      setOrders([...orders, { attribute: order, reverse: false }])
    }
  }

  return (
    <div className="grid-header">
      <div className="column-title"></div>
      {gridColumns &&
        gridColumns.map(column => {
          const order = orders.find(o => o.attribute === column)
          return (
            <div className="column-title" key={column} onClick={() => switchOrder(column)}>
              {t("process.attributes." + column)}
              {column === "price" && " (" + currency + ")"}
              {order && (
                <i className={"direction fas " + (order.reverse ? "fa-sort-up" : "fa-sort-down")}></i>
              )}
            </div>
        )})}
    </div>
  )
}

export default GridHeader
