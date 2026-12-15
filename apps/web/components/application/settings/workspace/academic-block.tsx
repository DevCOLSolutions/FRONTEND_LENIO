"use client"

import { ClipboardList } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useGradingTemplates } from "@/hooks/evaluations/use-grading-templates"

/** Plantillas de valoración guardadas en el espacio, para reutilizarlas al crear clases. */
export function AcademicBlock() {
    const { data: templates = [], isLoading } = useGradingTemplates()

    if (isLoading) return <Skeleton className="h-24 rounded-lg" />

    if (templates.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
                <ClipboardList className="size-6 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">Aún no tienes plantillas</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                    Guarda la valoración de una clase como plantilla y podrás aplicarla en tus otras clases.
                </p>
            </div>
        )
    }

    return (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {templates.map((template) => (
                <li key={template.publicId ?? template.id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{template.name}</p>
                        <p className="text-sm text-muted-foreground">
                            Escala {template.minGrade} a {template.maxGrade} · aprueba con {template.passingGrade}
                        </p>
                    </div>
                    {template.isDefault && <Badge variant="secondary">Predeterminada</Badge>}
                </li>
            ))}
        </ul>
    )
}
