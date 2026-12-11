import React, { Suspense } from "react"
import { createRoot } from "react-dom/client"
import { QueryClientProvider } from "@tanstack/react-query"
import queryClient from "./queryClient"
import "./translations/i18n"
import App from "Components/App"

const root = createRoot(document.getElementById("app") as Element);
root.render(
  <QueryClientProvider client={queryClient}>
    <Suspense fallback="loading">
      <App />
    </Suspense>
  </QueryClientProvider>
)
