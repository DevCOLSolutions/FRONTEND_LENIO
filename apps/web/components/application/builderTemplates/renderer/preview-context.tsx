"use client"

import { createContext, useContext } from "react"

export const PreviewContext = createContext<boolean>(false)

export function useIsPreview() {
  return useContext(PreviewContext)
}
