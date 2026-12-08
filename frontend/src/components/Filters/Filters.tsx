import React, { useState } from "react"
import { useTranslation } from "react-i18next"
import { useAppStore } from "Store"
import Popup from "Components/Popup"
import FilterValue from "./FilterValue"
import Filter, {Attribute, AttributeKey, Compare, CompareKey} from "Utils/Filter"
import "./Filters.scss"

const Filters = () => {
  const { t } = useTranslation()
  const filters = useAppStore(state => state.filters)
  const setFilters = useAppStore(state => state.setFilters)

  const firstAttribute = Object.values(Filter.attributes)[0] as Attribute<AttributeKey>
  const [attribute, setAttribute] = useState<AttributeKey>(firstAttribute.key)
  const [compare, setCompare] = useState<CompareKey>((firstAttribute.compares[0] as Compare<CompareKey>).key)
  const [value, setValue] = useState("")

  const handleAttributeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setAttribute(event.target.value as AttributeKey)
    setCompare((Filter.attributes[event.target.value as AttributeKey].compares[0] as Compare<CompareKey>).key)
  }
  const handleCompareChange = (event: React.ChangeEvent<HTMLSelectElement>) => setCompare(event.target.value as CompareKey)
  const handleValueChange = (val: string) => setValue(val)

  const handleAddClick = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFilters(
      filters.concat({
        attribute: attribute,
        compare: compare,
        value: Filter.attributes[attribute].type === "number" ? Number(value) : value,
      })
    )
    setValue("")
  }

  const handleRemoveClick = (index: number) => setFilters(filters.filter((_, i) => i !== index))

  return (
    <Popup name="filters" icon={{ icon: "fas fa-filter" }} title={t("process.filter")}>
      <div className="filters">
        <div className="current-filters">
          {filters.map((filter, index) => (
            <div className="filter" key={index}>
              <span className="attribute">{t("process.attributes." + filter.attribute)}</span>
              <span className="compare">{Filter.compares[filter.compare].name}</span>
              <span className="value">{filter.value}</span>
              <button
                type="button"
                className="remove-filter fas fa-minus"
                onClick={() => handleRemoveClick(index)}
              ></button>
            </div>
          ))}
        </div>
        <form className="new-filter" onSubmit={handleAddClick}>
          <select className="filter-attribute" value={attribute} onChange={handleAttributeChange}>
            {Object.values(Filter.attributes).map(attr => (
              <option value={attr.key} key={attr.key}>
                {t("process.attributes." + attr.key)}
              </option>
            ))}
          </select>
          <select className="filter-compare" value={compare} onChange={handleCompareChange}>
            {Filter.attributes[attribute].compares.map(cmp => (
              <option value={cmp.key} key={cmp.key}>
                {cmp.name}
              </option>
            ))}
          </select>
          <FilterValue
            attribute={attribute}
            compare={compare}
            value={value}
            handleValueChange={handleValueChange}
          />
          <button type="submit" className="add-filter fas fa-plus"></button>
        </form>
      </div>
    </Popup>
  )
}

export default Filters
