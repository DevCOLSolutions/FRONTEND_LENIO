"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { GraduationCap } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useAcademicStructure } from "@/hooks/academic/use-academic-structure"
import { loadDraft } from "@/lib/academic-structure/draft"

/** Invita a armar el colegio mientras no tenga cursos. En un espacio personal, o a quien no administra, no aparece. */
export function StructureOffer() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data, workspaceId } = useAcademicStructure()
    if (!data || data.isSetUp || !workspaceId) return null

    const hasDraft = loadDraft(workspaceId, data) !== null
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary" />
                <div className="space-y-0.5">
                    <h2 className="text-sm font-medium text-foreground">{hasDraft ? "Sigue armando tu colegio" : "Arma la estructura de tu colegio"}</h2>
                    <p className="text-sm text-muted-foreground">Año lectivo, grados, plan de estudios, cursos y escala, paso a paso.</p>
                </div>
            </div>
            <Button asChild className="shrink-0">
                <Link href={`/w/${nanoId}/academic/structure`}>{hasDraft ? "Continuar" : "Empezar"}</Link>
            </Button>
        </section>
    )
}
