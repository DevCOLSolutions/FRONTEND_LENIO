"use client"

import { createContext, useContext } from "react"

interface LeafEditValue {
    /** El bloque está en modo escritura (se entra con doble clic). */
    editing: boolean
    stop: () => void
}

export const LeafEditContext = createContext<LeafEditValue>({ editing: false, stop: () => {} })

export const useLeafEditing = () => useContext(LeafEditContext)
