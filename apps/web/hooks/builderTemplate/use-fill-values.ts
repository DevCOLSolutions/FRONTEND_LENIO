import { useCallback, useEffect, useRef, useState } from "react"
import type { TemplateFieldValueData } from "@/types/builderTemplate/template-instance"

export type FillValues = Record<string, TemplateFieldValueData>

const AUTOSAVE_MS = 600

/** Lo que se escribe en una hoja. Se guarda solo tras una pausa y también al salir. */
export function useFillValues(initial: FillValues, save: (values: FillValues) => void) {
    const [values, setValues] = useState(initial)
    const [dirty, setDirty] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const pending = useRef<FillValues | null>(null)

    const flush = useCallback(() => {
        if (timer.current) clearTimeout(timer.current)
        timer.current = null
        if (!pending.current) return
        const next = pending.current
        pending.current = null
        setDirty(false)
        save(next)
    }, [save])

    // Si se cambia de pantalla con algo sin guardar, se guarda al salir.
    const flushRef = useRef(flush)
    useEffect(() => {
        flushRef.current = flush
    }, [flush])
    useEffect(() => () => flushRef.current(), [])

    const setValue = useCallback(
        (nodeId: string, value: TemplateFieldValueData) => {
            setValues((prev) => {
                const next = { ...prev, [nodeId]: value }
                pending.current = next
                return next
            })
            setDirty(true)
            if (timer.current) clearTimeout(timer.current)
            timer.current = setTimeout(flush, AUTOSAVE_MS)
        },
        [flush]
    )

    /** Lo que estaba por guardarse ya no interesa. */
    const discardPending = useCallback(() => {
        if (timer.current) clearTimeout(timer.current)
        timer.current = null
        pending.current = null
        setDirty(false)
    }, [])

    return { values, setValues, setValue, dirty, flush, discardPending }
}
