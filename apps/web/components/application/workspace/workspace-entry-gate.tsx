"use client"

import { useEffect, useRef, useState } from "react"
import { useParams } from "next/navigation"
import gsap from "gsap"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspace } from "@/hooks/workspace/use-workspace"
import { useClases } from "@/hooks/classes/use-clases"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useAcademicYearNavigation } from "@/hooks/academic/use-academic-year-navigation"
import { isWorkspaceEntryReady } from "@/lib/workspace-entry-ready"
import { WorkspaceEntryScreen } from "./workspace-entry-screen"

/** Tiempo mínimo en pantalla, para que el logo alcance a armarse y no parpadee cuando todo llega rápido. */
const MIN_VISIBLE_MS = 1200
/** Si algo no llega en este tiempo se abre igual (por si una petición se queda colgada). */
const MAX_WAIT_MS = 15000

type Phase = "waiting" | "leaving" | "gone"

/**
 * Tapa el espacio al entrar hasta que lo que se ve de inicio ya cargó (clases, años, documentos y saludo),
 * para que no se vean esqueletos ni saltos. Pide los mismos datos que las demás partes, así que no duplica peticiones.
 * Solo aparece al entrar al espacio: al navegar dentro de la app no vuelve a salir.
 */
export function WorkspaceEntryGate() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const firstName = useAuthStore((s) => s.user?.firstName)
    const workspace = useWorkspace(nanoId)
    const { viewingYear, isLoading: yearsLoading, isPeriodsLoading } = useAcademicYearNavigation()
    const yearId = viewingYear?.id
    const yearClasses = useClases({ academicYearPublicId: yearId ?? undefined, enabled: Boolean(yearId) })
    const homeClasses = useClases({})
    const documents = useTemplates()

    const ready = isWorkspaceEntryReady({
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
    const startedAt = useRef(0)
    const screenRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        startedAt.current = Date.now()
        const giveUp = setTimeout(() => setPhase((p) => (p === "waiting" ? "leaving" : p)), MAX_WAIT_MS)
        return () => clearTimeout(giveUp)
    }, [])

    useEffect(() => {
        if (phase !== "waiting" || !ready) return
        const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt.current))
        const timer = setTimeout(() => setPhase("leaving"), remaining)
        return () => clearTimeout(timer)
    }, [phase, ready])

    useEffect(() => {
        if (phase !== "leaving") return
        const el = screenRef.current
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setPhase("gone")
            return
        }
        const tween = gsap.to(el, { opacity: 0, duration: 0.4, ease: "power1.out", onComplete: () => setPhase("gone") })
        return () => {
            tween.kill()
        }
    }, [phase])

    if (phase === "gone") return null

    return (
        <div ref={screenRef} className="fixed inset-0 z-100">
            <WorkspaceEntryScreen firstName={firstName} />
        </div>
    )
}
