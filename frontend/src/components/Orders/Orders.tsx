import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { useAppStore } from "Store"
import Popup from "Components/Popup"
import Order, { Attribute, AttributeKey } from "Utils/Order"
import "./Orders.scss"

const Orders = () => {
  const { t } = useTranslation()
  const orders = useAppStore(state => state.orders)
  const setOrders = useAppStore(state => state.setOrders)

  const firstAttribute = Object.values(Order.attributes)[0] as Attribute<AttributeKey>
  const [attribute, setAttribute] = useState<AttributeKey>(firstAttribute.key)
  const [reverse, setReverse] = useState(false)

  const handleAttributeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    if (value in Order.attributes)
      setAttribute(value as AttributeKey)
  }

  const handleReverseChange = (event: React.ChangeEvent<HTMLInputElement>) =>
    setReverse(event.target.checked)

  const handleAddClick = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOrders(
      orders.concat({
        attribute: attribute,
        reverse: reverse,
      })
    )
    setReverse(false)
  }

  const handleRemoveClick = (index: number) => setOrders(orders.filter((_, i) => i !== index))

  return (
    <Popup name="orders" icon={{ icon: "fas fa-sort" }} title={t("process.sort")}>
      <div className="orders">
        <div className="current-orders">
          {orders.map((order, index) => (
            <div className="order" key={index}>
              <span className="attribute">{t("process.attributes." + order.attribute)}</span>
              <i className={"direction fas " + (order.reverse ? "fa-sort-up" : "fa-sort-down")}></i>
              <button
                type="button"
                className="remove-order fas fa-minus"
                onClick={() => handleRemoveClick(index)}
              ></button>
            </div>
          ))}
        </div>
        <form className="new-order" onSubmit={handleAddClick}>
          <select className="order-attribute" value={attribute} onChange={handleAttributeChange}>
            {Object.values(Order.attributes).map(
              attr =>
                attr.key !== "id" && (
                  <option value={attr.key} key={attr.key}>
                    {t("process.attributes." + attr.key)}
                  </option>
                )
            )}
          </select>
          <input
            type="checkbox"
            className="order-reverse"
            id="order-reverse"
            checked={reverse}
            onChange={handleReverseChange}
          />
          <label htmlFor="order-reverse" className="button fas"></label>
          <button type="submit" className="add-order fas fa-plus"></button>
        </form>
      </div>
    </Popup>
  )
}

export default Orders
