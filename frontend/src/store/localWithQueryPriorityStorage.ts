import { type StateStorage } from 'zustand/middleware'

type QueryType = "string" | "number" | "bool" | "object" | "ref"

export type Query = {
  key: string
  q: string
  type: QueryType
  validate?: (value: unknown) => unknown
}

const assertType = (value: unknown, type: string) => {
  if (typeof value !== type)
    throw new Error("Value is not of type " + type)
  return value
}

const getValue: Record<QueryType, (value: string) => unknown> = {
  'string': v=> v,
  'number': v => assertType(JSON.parse(v), "number"),
  'bool': v => assertType(JSON.parse(v), "boolean"),
  'object': v => JSON.parse(v),
  'ref': v => ({id: assertType(JSON.parse(v), "number"), name:""})
}

const consumeQueryOverrides = <AppState>(queries: Query[]): Partial<AppState> => {
  if (typeof window === 'undefined') return {}

  const params = new URLSearchParams(window.location.search)
  const overrides: Record<string, unknown> = {}
  let consumedAny = false

  queries.forEach(q => {
    const stringValue = params.get(q.q)
    if (stringValue) {
      try {
        let value = getValue[q.type](stringValue)
        value = q.validate ? q.validate(value) : value
        overrides[q.key] = value
        params.delete(q.q)
        consumedAny = true
      } catch (e) {
        console.error("Query param " + q.q + " (" + q.key + ") not correctly formatted", (e as Error).message)
      }
    }
  })

  // Strip only the consumed params from the URL without reloading
  if (consumedAny) {
    const qs = params.toString()
    const cleanUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`
    window.history.replaceState(window.history.state, '', cleanUrl)
  }

  return overrides as Partial<AppState>
}

const localWithQueryPriority = <AppState>(queries: Query[]): StateStorage => {
  return {
    getItem: (name) => {
      const rawLocal = localStorage.getItem(name)
      const queryOverrides = consumeQueryOverrides<AppState>(queries)

      // Nothing in localStorage and nothing in URL
      if (!rawLocal && Object.keys(queryOverrides).length === 0) {
        return null
      }

      const parsed = rawLocal ? JSON.parse(rawLocal) : { state: {}, version: 0 }

      return JSON.stringify({
        ...parsed,
        state: {
          ...parsed.state,
          ...queryOverrides, // Query string wins over localStorage
        },
      })
    },
    setItem: (name, value) => localStorage.setItem(name, value),
    removeItem: (name) => localStorage.removeItem(name),
  }
}

export default localWithQueryPriority