"use client"

import { createContext, useContext } from "react"
import type { TemplateFieldValueData } from "@/types/builderTemplate/template-instance"

export interface FillContextValue {
    /** Lo que se ha escrito, por id de nodo. */
    values: Record<string, TemplateFieldValueData | undefined>
    setValue: (nodeId: string, value: TemplateFieldValueData) => void
    /** Valores de las variables `{{clave}}` del formato ya resueltos para esta planeación. */
    variables: Record<string, string>
    /** Cuando es true el documento se puede ver pero no editar. */
    readOnly?: boolean
}

/** Si hay un contexto, el documento se está diligenciando: los campos son editables y las variables se reemplazan. */
export const FillContext = createContext<FillContextValue | null>(null)

export function useFill() {
    return useContext(FillContext)
}

const escapeHtml = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** Reemplaza `{{clave}}` por su valor; las claves sin valor se dejan tal cual. */
export function resolveVariables(text: string, variables: Record<string, string>, asHtml = false) {
    return text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, key: string) => {
        const value = variables[key]
        if (value === undefined) return match
        return asHtml ? escapeHtml(value) : value
    })
}

/** Filas de una tabla diligenciada, guardadas como texto JSON dentro del valor del campo. */
export function parseTableRows(value: unknown): string[][] | null {
    if (typeof value !== "string" || !value) return null
    try {
        const parsed = JSON.parse(value)
        return Array.isArray(parsed) ? (parsed as string[][]) : null
    } catch {
        return null
    }
}
