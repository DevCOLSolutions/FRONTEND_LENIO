import { Check, Loader2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { formatDate } from "@/lib/dateFormat"

interface FormatListProps {
    formats: DocumentSummary[]
    selectedId?: string | null
    /** Formato que se está asignando a la clase. */
    pendingId?: string | null
    onChoose: (format: DocumentSummary) => void
    className?: string
}

/** Formatos del docente, con la imagen de documento de Lenio, para elegir con cuál planear. */
export function FormatList({ formats, selectedId, pendingId, onChoose, className }: FormatListProps) {
    return (
        <ul className={cn("grid gap-3", className)}>
            {formats.map((format) => (
                <li key={format.id}>
                    <button
                        type="button"
                        disabled={Boolean(pendingId)}
                        onClick={() => onChoose(format)}
                        className={cn(
                            "flex h-full w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60",
                            format.id === selectedId && "border-primary bg-primary/5"
                        )}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio */}
                        <img src="/iconos-lenio/formato.png" alt="" aria-hidden="true" className="size-12 shrink-0 object-contain" />
                        <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-sm font-medium break-words text-foreground">{format.nombre}</span>
                            <span className="block text-xs text-muted-foreground">Editado el {formatDate(format.modificadoEn)}</span>
                        </span>
                        {pendingId === format.id ? (
                            <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
                        ) : format.id === selectedId ? (
                            <Check className="size-4 shrink-0 text-primary" aria-label="Elegido" />
                        ) : null}
                    </button>
                </li>
            ))}
        </ul>
    )
}
