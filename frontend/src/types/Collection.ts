import Record from "Types/Record"

type Pagination = {
  nextpage: number | null
  page: number
  pagecount: number
  pagesize: number
  previouspage: number | null
}

type Collection = {
  [key: number]: Record
}

export type PaginatedCollection = {
  data: Collection
  pagination: Pagination
}

export default Collection