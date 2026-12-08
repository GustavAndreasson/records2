import React from "react"
import { useTranslation } from "react-i18next"
import { useAppStore } from "Store"
import Order, { AttributeKey } from "Utils/Order"
import "./GridSettings.scss"

const GridSettings = () => {
  const { t } = useTranslation()
  const gridView = useAppStore(state => state.gridView)
  const gridColumns = useAppStore(state => state.gridColumns)
  const setGridView = useAppStore(state => state.setGridView)
  const setGridColumns = useAppStore(state => state.setGridColumns)

  const orderAttributeKeys = Object.keys(Order.attributes) as AttributeKey[]
  const handleColumnSelect = (attribute: AttributeKey) =>
    setGridColumns(
      orderAttributeKeys.filter(
        (attr) =>
          (gridColumns.includes(attr) && attr !== attribute) ||
          (!gridColumns.includes(attr) && attr === attribute)
      )
    )

  return (
    <>
      <div className="grid-enable">
        <div className="grid-enable-label">{t("settings.layout")}</div>
        <button
          type="button"
          className={"fas fa-grip-horizontal" + (!gridView ? " selected" : "")}
          onClick={() => setGridView(false)}
          disabled={!gridView}
        ></button>
        <button
          type="button"
          className={"fas fa-list" + (gridView ? " selected" : "")}
          onClick={() => setGridView(true)}
          disabled={gridView}
        ></button>
      </div>
      {gridView && (
        <div className="grid-columns-settings">
          <div className="grid-columns-settings-label">{t("settings.columns")}</div>
          <div className="grid-columns-select">
            {orderAttributeKeys.map(attribute => (
              <div
                className={
                  "grid-columns-option" + (gridColumns.includes(attribute) ? " selected" : "")
                }
                key={attribute}
                onClick={() => handleColumnSelect(attribute)}
              >
                {t("process.attributes." + attribute)}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export default GridSettings
