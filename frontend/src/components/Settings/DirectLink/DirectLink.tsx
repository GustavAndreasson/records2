import React, { useState, useRef, useEffect } from "react"
import { useDirectLink } from "Store"
import "./DirectLink.scss"

const DirectLink = () => {
  const directLink = useDirectLink()
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const copyLink = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      await navigator.clipboard.writeText(directLink)
      setCopied(true)

      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      console.error("Could not copy link:", (e as Error).message)
    }
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <form className="direct-link" onSubmit={copyLink}>
      <input type="text" readOnly value={directLink} />
      <button
        type="submit"
        className={copied ? "fas fa-check" : "fas fa-copy"}
        aria-label={copied ? "Copied!" : "Copy link"}
        title={copied ? "Copied!" : "Copy link"}
      ></button>
    </form>
  )
}

export default DirectLink
