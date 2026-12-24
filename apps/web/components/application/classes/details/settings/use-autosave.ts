import { useCallback, useEffect, useRef, useState } from "react"

export type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error" } | { kind: "incomplete"; message: string }

type Job = () => Promise<void>

/**
 * Guardado automático: espera a que el docente deje de escribir, guarda en orden y, si se cambia de vista antes,
 * guarda lo pendiente para que no se pierda.
 */
export function useAutosave(onError: (err: unknown) => void) {
    const [state, setState] = useState<SaveState>({ kind: "idle" })
    const pending = useRef<Job | null>(null)
    const failed = useRef<Job | null>(null)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const chain = useRef<Promise<void>>(Promise.resolve())
    const latest = useRef(0)
    const onErrorRef = useRef(onError)

    useEffect(() => {
        onErrorRef.current = onError
    })

    const flush = useCallback(() => {
        clearTimeout(timer.current)
        const job = pending.current
        if (!job) return
        pending.current = null
        const turn = ++latest.current
        chain.current = chain.current.then(async () => {
            try {
                await job()
                failed.current = null
                if (turn === latest.current && !pending.current) setState({ kind: "saved" })
            } catch (err) {
                if (turn !== latest.current) return
                failed.current = job
                setState({ kind: "error" })
                onErrorRef.current(err)
            }
        })
    }, [])

    const schedule = useCallback(
        (job: Job, delay = 0) => {
            clearTimeout(timer.current)
            pending.current = job
            setState({ kind: "saving" })
            timer.current = setTimeout(flush, delay)
        },
        [flush]
    )

    /** Falta algo para poder guardar: se descarta lo pendiente y se dice qué falta. */
    const hold = useCallback((message: string) => {
        clearTimeout(timer.current)
        pending.current = null
        setState({ kind: "incomplete", message })
    }, [])

    const retry = useCallback(() => {
        if (failed.current) schedule(failed.current)
    }, [schedule])

    useEffect(() => flush, [flush])

    return { state, schedule, hold, retry }
}
