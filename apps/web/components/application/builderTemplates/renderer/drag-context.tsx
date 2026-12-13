"use client"

import { createContext, useContext } from "react"

export interface DropState {

    activeId: string | null

    targetRow: number | null

    targetColumn: number | null

    targetSectionId: string | null

    rowSpan: number

    colSpan: number

    requiredRowSpan: number | null

}

export const DropContext = createContext<{
    dropState: DropState
    setDropState: React.Dispatch<React.SetStateAction<DropState>>
} | null>(null)

const DEFAULT_DROP_STATE: DropState = {
    activeId: null,
    targetRow: null,
    targetColumn: null,
    targetSectionId: null,
    rowSpan: 1,
    colSpan: 1,
    requiredRowSpan: null,
}

export function useDropContext() {
    const ctx = useContext(DropContext)
    return ctx ?? { dropState: DEFAULT_DROP_STATE, setDropState: () => {} }
}
