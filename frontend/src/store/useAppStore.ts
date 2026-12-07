import { create } from "zustand"
import Filter, { Filter as FilterType } from "Utils/Filter"
import Order, { Order as OrderType, AttributeKey } from "Utils/Order"
import Persistent from "Utils/Persistent"
import Record, { Listen } from "Types/Record"
import Artist from "Types/Artist"
import Progress from "Types/Progress"

Persistent.init([
  { path: "filters", lsKey: "filters", qKey: "f", validate: Filter.validate, default: [] },
  { path: "orders", lsKey: "orders", qKey: "o", validate: Order.validate, default: [] },
  { path: "discogsUsername", lsKey: "discogs_username", qKey: "u", default: "" },
  { path: "currency", lsKey: "currency", default: "SEK" },
  { path: "activeArtist", lsKey: "active_artist", qKey: "a", ref: true, default: null },
  {
    path: "viewArtistCollection",
    lsKey: "view_artist_collection",
    qKey: "va",
    default: false,
  },
  { path: "gridView", lsKey: "grid_view", default: false },
  { path: "gridColumns", lsKey: "grid_columns", default: ["artists", "name"] },
])

type DefaultState = {
  discogsUsername: string
  currency: string
  activeArtist: Artist | null
  activeRecord: number | null
  activeListen: Listen | null
  viewArtistCollection: boolean
  searchQuery: string
  filters: FilterType[]
  orders: OrderType[]
  gridView: boolean
  gridColumns: AttributeKey[]
  popups: string
  recordsLoading: number[]
  collectionLoading: boolean
  progress: Progress
  status: string
}

const defaultState: DefaultState = {
  // Selections & User
  discogsUsername: "",
  currency: "SEK",
  activeArtist: null,
  activeRecord: null,
  activeListen: null,
  viewArtistCollection: false,

  // Filters & Sorting
  searchQuery: "",
  filters: [],
  orders: [],

  // UI state
  gridView: false,
  gridColumns: ["artists", "name"],
  popups: "",
  recordsLoading: [],
  collectionLoading: false,
  progress: {},
  status: "",
}

export type State = DefaultState & {
  setDiscogsUsername: (discogsUsername: string) => void
  setCurrency: (currency: string) => void
  setActiveArtist: (activeArtist: Artist) => void
  showArtist: (activeArtist: Artist) => void
  hideArtist: () => void
  setActiveRecord: (activeRecord: number) => void
  showRecord: (activeRecord: Record) => void
  hideRecord: () => void
  setActiveListen: (activeListen: Listen) => void
  showListen: (activeListen: Listen) => void
  setViewArtistCollection: (viewArtistCollection: boolean) => void
  toggleViewArtistCollection: () => void
  setSearchQuery: (searchQuery: string) => void
  setFilters: (filters: FilterType[]) => void
  addFilter: (filter: FilterType) => void
  setOrders: (orders: OrderType[]) => void
  setGridView: (gridView: boolean) => void
  setGridColumns: (gridColumns: AttributeKey[]) => void
  showPopup: (popups: string) => void
  hidePopup: (popup: string) => void
  addRecordLoading: (recordLoading: number) => void
  removeRecordLoading: (recordLoading: number) => void
  setCollectionLoading: (collectionLoading: boolean) => void
  setProgress: (progress: Progress) => void
  updateProgress: (progress: Progress) => void
  setStatus: (status: string) => void
}

const initialPersistedState: DefaultState = Persistent.getInitialState(defaultState) as DefaultState

if (typeof window !== "undefined" && window.history && window.location) {
  window.history.replaceState({}, document.title, window.location.protocol + "//" + window.location.host + window.location.pathname)
}

export const useAppStore = create<State>((set) => ({
  ...initialPersistedState,

  // Actions
  setDiscogsUsername: (discogsUsername) => set({ discogsUsername }),
  setCurrency: (currency) => set({ currency }),
  setActiveArtist: (activeArtist) => set({ activeArtist }),
  showArtist: (activeArtist) => set({ activeArtist, activeRecord: null, viewArtistCollection: false }),
  hideArtist: () => set({ activeArtist: null, viewArtistCollection: false }),
  setActiveRecord: (activeRecord) => set({ activeRecord }),
  showRecord: (record) => set({ activeRecord: record?.id, popups: "recordInfo" }),
  hideRecord: () => set({ activeRecord: null }),
  setActiveListen: (activeListen) => set({ activeListen }),
  showListen: (activeListen) => set({ activeListen, popups: "recordInfo.listen" }),
  setViewArtistCollection: (viewArtistCollection) => set({ viewArtistCollection }),
  toggleViewArtistCollection: () => set((state) => ({ viewArtistCollection: !state.viewArtistCollection })),
  
  // Search & Filter Actions
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilters: (filters) => set({ filters }),
  addFilter: (filter) =>
    set((state) => {
      if (state.filters.some(
        (f) =>
            f.attribute === filter.attribute &&
            f.compare === filter.compare &&
            f.value === filter.value
      )) {
        return { activeRecord: null }
      }
      return {
        filters: [...state.filters, filter],
        activeRecord: null,
      }
    }),
  setOrders: (orders) => set({ orders }),

  // UI Actions
  setGridView: (gridView) => set({ gridView }),
  setGridColumns: (gridColumns) => set({ gridColumns }),
  showPopup: (popups) => set({ popups }),
  hidePopup: (popup) =>
    set((state) => ({
      popups:
        state.popups.indexOf(popup) === 0
          ? popup.substring(0, popup.lastIndexOf("."))
          : state.popups,
    })),
  addRecordLoading: (recordId) =>
    set((state) => ({ recordsLoading: [...state.recordsLoading, recordId] })),
  removeRecordLoading: (recordId) =>
    set((state) => ({
      recordsLoading: state.recordsLoading.filter((id) => id !== recordId),
    })),
  setCollectionLoading: (collectionLoading) => set({ collectionLoading }),
  setProgress: (progress) => set({ progress }),
  updateProgress: (progress) =>
    set((state) => ({ progress: { ...state.progress, ...progress } })),
  setStatus: (status) => set({ status }),
}))

Persistent.subscribe(useAppStore)

export default useAppStore
