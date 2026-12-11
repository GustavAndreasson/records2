import React from "react"
import { useDirectLink } from "Store"
import "./DirectLink.scss"

const DirectLink = () => {
  const directLink = useDirectLink()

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
