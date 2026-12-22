import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { FormatList } from "./format-list"

interface PlanningStartProps {
    formats: DocumentSummary[]
    pendingId?: string | null
    onChoose: (format: DocumentSummary) => void
    createHref: string
}

/** Primer paso de Planeación: elegir uno de tus formatos, o crear el primero. */
export function PlanningStart({ formats, pendingId, onChoose, createHref }: PlanningStartProps) {
    if (formats.length === 0) {
        return (
            <ListEmptyState
                illustration={
                    // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                    <img src="/iconos-lenio/formato.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
                }
                className="border-none bg-transparent py-16 [&>div:first-child]:size-32"
                title="Aún no tienes un formato de planeación"
                description="Diséñalo una vez en Lenio Lab. Cuando vuelvas, aparece aquí para que lo elijas."
                action={
                    <Button asChild className="h-10 px-5 text-sm">
                        <Link href={createHref}>Crear mi formato</Link>
                    </Button>
                }
            />
        )
    }

    return (
        <div className="mx-auto w-full max-w-3xl space-y-4 py-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                    <p className="font-heading text-lg font-medium text-foreground">Elige tu formato de planeación</p>
                    <p className="text-sm text-muted-foreground">Con él vas a planear esta clase. Puedes cambiarlo cuando quieras.</p>
                </div>
                <Button asChild variant="outline" className="h-10 text-sm">
                    <Link href={createHref}>
                        <Plus className="size-4" />
                        Crear otro
                    </Link>
                </Button>
            </div>
            <FormatList formats={formats} pendingId={pendingId} onChoose={onChoose} className="sm:grid-cols-2" />
        </div>
    )
}
