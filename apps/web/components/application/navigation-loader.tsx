"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { classScopeOfPath, loaderAreaForPath, type LoaderArea } from "@/lib/loader-messages"

/** Si la pantalla no cambia en este tiempo, se deja de mostrar el cargador (por si la navegación falla). */
const MAX_WAIT_MS = 15000

/**
 * Muestra el logo de Lenio en cuanto se hace clic en un enlace interno, sin esperar a que llegue la pantalla nueva,
 * y lo quita cuando la ruta cambia.
 */
export function NavigationLoader() {
    const pathname = usePathname()
    const [leaving, setLeaving] = useState<string | null>(null)
    const [targetArea, setTargetArea] = useState<LoaderArea>("general")
    // Entre pestañas de la misma clase solo se tapa el contenido de la pestaña, no el encabezado ni las pestañas.
    const [contained, setContained] = useState(false)
    const [seenPath, setSeenPath] = useState(pathname)

    // Cuando la ruta cambia, la pantalla nueva ya llegó: se olvida el clic anterior.
    if (seenPath !== pathname) {
        setSeenPath(pathname)
        setLeaving(null)
    }

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined

        const onClick = (event: MouseEvent) => {
            if (event.defaultPrevented && !(event.target instanceof Element && event.target.closest("a[href]"))) return
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
            if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return
            const url = new URL(anchor.href, window.location.href)
            if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
            setLeaving(window.location.pathname)
            setTargetArea(loaderAreaForPath(url.pathname))
            const currentClass = classScopeOfPath(window.location.pathname)
            setContained(currentClass !== null && currentClass === classScopeOfPath(url.pathname))
            clearTimeout(timer)
            timer = setTimeout(() => setLeaving(null), MAX_WAIT_MS)
        }

        document.addEventListener("click", onClick)
        return () => {
            document.removeEventListener("click", onClick)
            clearTimeout(timer)
        }
    }, [])

    // Mientras la ruta siga siendo la misma desde la que se hizo clic, la pantalla nueva aún no llegó.
    if (leaving === null || leaving !== pathname) return null
    return <LenioLoader cover contained={contained} area={targetArea} />
}
