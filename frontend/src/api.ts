import { DataList } from "Types/MultiData"

const api = {
  getCollection: async (discogsUsername: string, page: number) =>
    fetch("records/collection/" + discogsUsername + "?pagesize=30&page=" + page),
  updateCollection: async (discogsUsername: string) =>
    fetch("records/collection/" + discogsUsername + "/update"),
  getRecord: async (recordId: number) => fetch("records/record/" + recordId),
  updateRecord: async (recordId: number) => fetch("records/record/" + recordId + "/update"),
  getArtist: async (artistId: number) => fetch("records/artist/" + artistId),
  getArtistReleases: async (artistId: number, page: number) =>
    fetch("records/artist/" + artistId + "/releases?pagesize=30&page=" + page),
  updateArtist: async (artistId: number) => fetch("records/artist/" + artistId + "/update"),
  updateArtistReleases: async (artistId: number) => fetch("records/artist/" + artistId + "/releases/update"),
  getArtistAutocomplete: async (artistStart: string, length: number) =>
    fetch("records/artist/autocomplete?q=" + encodeURIComponent(artistStart) + "&l=" + length),
  getMultipleData: async (dataLists: DataList) =>
    fetch(
      "records/multidata?" +
        (dataLists.artists && dataLists.artists.length
          ? "artists=" + dataLists.artists.map(d => encodeURIComponent(d)).join(",")
          : "") +
        (dataLists.labels && dataLists.labels.length
          ? "&labels=" + dataLists.labels.map(d => encodeURIComponent(d)).join(",")
          : "") +
        (dataLists.releases && dataLists.releases.length
          ? "&releases=" + dataLists.releases.map(d => encodeURIComponent(d)).join(",")
          : "") +
        (dataLists.masters && dataLists.masters.length
          ? "&masters=" + dataLists.masters.map(d => encodeURIComponent(d)).join(",")
          : "")
    ),
  getSyncStatus: (jobType: string, target: string) =>
    fetch(`/records/sync-status/${jobType}/${encodeURIComponent(target)}`),
  getProgress: async () => fetch("records/progress"),
  getRate: async (currency: string) => fetch("records/rate/" + currency),
}

export default api
