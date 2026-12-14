"use client"

import { createContext, useContext } from "react"

/** Número automático de cada pregunta del documento, por id de bloque. */
export const NumberingContext = createContext<Record<string, number>>({})

export function useQuestionNumber(nodeId: string): number | undefined {
    return useContext(NumberingContext)[nodeId]
}
