"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { useParams } from "next/navigation"
import gsap from "gsap"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspace } from "@/hooks/workspace/use-workspace"
import { useClases } from "@/hooks/classes/use-clases"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useAcademicYearNavigation } from "@/hooks/academic/use-academic-year-navigation"
import { isWorkspaceEntryReady } from "@/lib/workspace-entry-ready"
import { entryMessages, pickEntryOpening } from "@/lib/loader-messages"
import { WorkspaceEntryScreen } from "./workspace-entry-screen"

/** Tiempo mínimo con las frases a la vista, para que se alcance a leer y no parpadee cuando todo llega rápido. */
const MIN_VISIBLE_MS = 2000
/** Si algo no llega en este tiempo se abre igual (por si una petición se queda colgada). */
const MAX_WAIT_MS = 15000

type Phase = "waiting" | "finishing" | "leaving" | "gone"

const LAST_OPENING_KEY = "lenio:entry-opening"
const noopSubscribe = () => () => {}
let chosenOpening: string | null = null

/** Elige con qué frase abre Lenio, una sola vez por carga de la página y distinta de la última que se vio. */
function chooseOpening(): string {
    if (chosenOpening === null) {
        let previous: string | null = null
        try {
            previous = window.localStorage.getItem(LAST_OPENING_KEY)
        } catch {
            // Sin almacenamiento disponible (navegación privada): se elige igual, solo que sin recordar la anterior.
        }
        chosenOpening = pickEntryOpening({ hour: new Date().getHours(), previous, random: Math.random() })
        try {
            window.localStorage.setItem(LAST_OPENING_KEY, chosenOpening)
        } catch {
            // Sin almacenamiento disponible (navegación privada): se elige igual, solo que sin recordar la anterior.
        }
    }
    return chosenOpening
}

/**
 * Tapa el espacio al entrar hasta que lo que se ve de inicio ya cargó (perfil, clases, años y documentos),
 * para que no se vean esqueletos ni saltos. Mientras tanto Lenio va diciendo qué está haciendo, una frase tras otra, abriendo cada vez con una distinta.
 * Pide los mismos datos que las demás partes, así que no duplica peticiones.
 * Solo aparece al entrar al espacio: al navegar dentro de la app no vuelve a salir.
 */
export function WorkspaceEntryGate() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const user = useAuthStore((s) => s.user)
    // En el servidor no hay apertura (null); el navegador la elige al hidratar, así el texto no cambia entre uno y otro.
    const opening = useSyncExternalStore(noopSubscribe, chooseOpening, () => null)
    const workspace = useWorkspace(nanoId)
    const { viewingYear, isLoading: yearsLoading, isPeriodsLoading } = useAcademicYearNavigation()
    const yearId = viewingYear?.id
    const yearClasses = useClases({ academicYearPublicId: yearId ?? undefined, enabled: Boolean(yearId) })
    const homeClasses = useClases({})
    const documents = useTemplates()

    const ready = isWorkspaceEntryReady({
        userPending: user === null,
        workspacePending: workspace.isPending,
        yearsLoading,
        periodsLoading: isPeriodsLoading,
        hasYear: Boolean(yearId),
        yearClassesPending: yearClasses.isPending,
        homeClassesPending: homeClasses.isPending,
        documentsPending: documents.isPending,
    })

    // Si ya estaba todo en memoria al montar, no se muestra nada.
    const [phase, setPhase] = useState<Phase>(() => (ready ? "gone" : "waiting"))
    const [index, setIndex] = useState(0)
    const startedAt = useRef(0)
    const screenRef = useRef<HTMLDivElement>(null)

    // Las frases empiezan en cuanto se elige la apertura; ninguna usa el nombre, así que no hay nada que esperar.
    const messages = useMemo(() => entryMessages(opening ?? undefined), [opening])
    const lastIndex = messages.length - 1
    const speaking = opening !== null

    useEffect(() => {
        const giveUp = setTimeout(() => setPhase((p) => (p === "waiting" || p === "finishing" ? "leaving" : p)), MAX_WAIT_MS)
        return () => clearTimeout(giveUp)
    }, [])

    // Una frase tras otra, cada una el tiempo que le toca; si la carga se alarga, se queda en la penúltima.
    useEffect(() => {
        if (phase !== "waiting" || !speaking) return
        if (startedAt.current === 0) startedAt.current = Date.now()
        if (index >= lastIndex - 1) return
        const timer = setTimeout(() => setIndex((i) => i + 1), messages[index]?.ms ?? 1500)
        return () => clearTimeout(timer)
    }, [phase, speaking, index, lastIndex, messages])

    // Cuando todo llegó, Lenio dice la frase de cierre y se abre el espacio.
    useEffect(() => {
        if (phase !== "waiting" || !ready || !speaking) return
        const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt.current))
        const timer = setTimeout(() => {
            setIndex(lastIndex)
            setPhase("finishing")
        }, remaining)
        return () => clearTimeout(timer)
    }, [phase, ready, speaking, lastIndex])

    useEffect(() => {
        if (phase !== "finishing") return
        const timer = setTimeout(() => setPhase("leaving"), messages[lastIndex]?.ms ?? 1100)
        return () => clearTimeout(timer)
    }, [phase, messages, lastIndex])

    useEffect(() => {
        if (phase !== "leaving") return
        const el = screenRef.current
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setPhase("gone")
            return
        }
        const tween = gsap.to(el, { opacity: 0, duration: 0.5, ease: "power1.out", onComplete: () => setPhase("gone") })
        return () => {
            tween.kill()
        }
    }, [phase])

    if (phase === "gone") return null

    return (
        <div ref={screenRef} className="fixed inset-0 z-100">
            <WorkspaceEntryScreen message={speaking ? messages[index]?.text : undefined} />
        </div>
    )
}
