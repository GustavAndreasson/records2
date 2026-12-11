import { type StateStorage } from 'zustand/middleware'

type QueryType = "string" | "number" | "bool" | "object" | "ref"

export type Query = {
  key: string
  q: string
  type: QueryType
}

const getValue: Record<QueryType, (value: string) => unknown> = {
  'string': v=> v,
  'number': v => parseInt(v),
  'bool': v => Boolean(v),
  'object': v => JSON.parse(v),
  'ref': v => ({id: parseInt(v), name:""})
}


function consumeQueryOverrides<AppState>(queries: Query[]): Partial<AppState> {
  if (typeof window === 'undefined') return {}

  const params = new URLSearchParams(window.location.search)
  const overrides: Record<string, unknown> = {}
  let consumedAny = false

  queries.forEach(q => {
    const value = params.get(q.q)
    if (value) {
      try {
        overrides[q.key] = getValue[q.type](value)
        params.delete(q.q)
        consumedAny = true
      } catch (e) {
        console.error("Query param " + q.q + " not correctly formatted")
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

// 2. Wrap localStorage so getItem prioritizes & clears the query string
/*const localWithQueryPriority: StateStorage = {
  getItem: (name) => {
    const rawLocal = localStorage.getItem(name)
    const queryOverrides = consumeQueryOverrides()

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
}*/

function localWithQueryPriority<AppState>(queries: Query[]): StateStorage {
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