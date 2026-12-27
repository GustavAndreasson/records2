import { DataList } from "Types/MultiData"

function getCookie(name: string) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i]?.trim();
      // Does this cookie string begin with the name we want?
      if (cookie && cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue || "";
}
const csrftoken = getCookie('csrftoken');

const api = {
  getCollection: async (discogsUsername: string, page: number) =>
    fetch("records/collection/" + discogsUsername, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
      body: JSON.stringify({ pagesize: 30, page: page }),
    }),
  updateCollection: async (discogsUsername: string) =>
    fetch("records/collection/" + discogsUsername + "/update", {
      method: "POST",
      headers: {
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
    }),
  getRecord: async (recordId: number) => fetch("records/record/" + recordId),
  updateRecord: async (recordId: number) => fetch("records/record/" + recordId + "/update", {
      method: "POST",
      headers: {
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
    }),
  getArtist: async (artistId: number) => fetch("records/artist/" + artistId),
  getArtistReleases: async (artistId: number, page: number) =>
    fetch("records/artist/" + artistId + "/releases", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
      body: JSON.stringify({ pagesize: 30, page: page }),
    }),
  updateArtist: async (artistId: number) => fetch("records/artist/" + artistId + "/update", {
      method: "POST",
      headers: {
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
    }),
  updateArtistReleases: async (artistId: number) => fetch("records/artist/" + artistId + "/releases/update", {
      method: "POST",
      headers: {
        "X-CSRFToken": csrftoken,
      },
      mode: 'same-origin',
    }),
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
