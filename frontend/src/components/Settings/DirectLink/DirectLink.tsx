import React, { useMemo } from "react"
import { useAppStore } from "Store"
import { getDirectLink } from "Store/selectors"
import "./DirectLink.scss"

const DirectLink = () => {
  const discogsUsername = useAppStore(state => state.discogsUsername)
  const orders = useAppStore(state => state.orders)
  const filters = useAppStore(state => state.filters)
  const activeArtist = useAppStore(state => state.activeArtist)
  const viewArtistCollection = useAppStore(state => state.viewArtistCollection)

  const directLink = useMemo(() => {
    return getDirectLink({
      discogsUsername,
      orders,
      filters,
      activeArtist,
      viewArtistCollection,
    })
  }, [discogsUsername, orders, filters, activeArtist, viewArtistCollection])

  const copyLink = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await navigator.clipboard.writeText(directLink)
    } catch (error) {
      console.error("Could not copy link:", error)
    }
  }

  return (
    <form className="direct-link" onSubmit={copyLink}>
      <input type="text" readOnly value={directLink} />
      <button type="submit" className="fas fa-copy"></button>
    </form>
  )
}

export default DirectLink
