import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

/**
 * Evita perder lo escrito: avisa al cerrar o recargar la pestaña y al seguir un enlace. Lo demás (cambiar de periodo, por
 * ejemplo) se envuelve con `guard`. Quien lo usa muestra el aviso con `isAsking`.
 */
export function useUnsavedChanges(isDirty: boolean) {
    const router = useRouter()
    const [leave, setLeave] = useState<(() => void) | null>(null)

    const guard = useCallback((action: () => void) => (isDirty ? setLeave(() => action) : action()), [isDirty])

    useEffect(() => {
        if (!isDirty) return
        const onUnload = (event: BeforeUnloadEvent) => event.preventDefault()
        const onClick = (event: MouseEvent) => {
            const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
            const opensElsewhere = event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || link?.target === "_blank" || link?.hasAttribute("download")
            if (!link || opensElsewhere || link.origin !== window.location.origin || link.pathname === window.location.pathname) return
            event.preventDefault()
            event.stopPropagation()
            const href = link.pathname + link.search + link.hash
            setLeave(() => () => router.push(href))
        }
        window.addEventListener("beforeunload", onUnload)
        // En la captura, antes de que el enlace navegue.
        document.addEventListener("click", onClick, true)
        return () => {
            window.removeEventListener("beforeunload", onUnload)
            document.removeEventListener("click", onClick, true)
        }
    }, [isDirty, router])

    return {
        guard,
        isAsking: leave !== null,
        stay: () => setLeave(null),
        discard: () => {
            setLeave(null)
            leave?.()
        },
    }
}
