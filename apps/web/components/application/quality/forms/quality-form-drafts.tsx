"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronRight, FilePenLine } from "lucide-react"
import { useQualityForms } from "@/hooks/quality/use-quality-forms"
import { formatSavedAt } from "@/lib/dateFormat"

/** Los formatos que la persona empezó y no ha terminado. Si no hay, no ocupa espacio. */
export function QualityFormDrafts({ processId }: { processId: string }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data: drafts } = useQualityForms(processId)
    if (!drafts?.length) return null

    return (
        <section className="space-y-2">
            <h3 className="text-sm font-medium text-foreground">Sin terminar</h3>
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {drafts.map((draft) => (
                    <li key={draft.publicId}>
                        <Link href={`/w/${nanoId}/quality/forms/${draft.publicId}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                            <FilePenLine className="size-5 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 space-y-1">
                                <span className="block text-sm font-medium break-words text-foreground">{draft.name}</span>
                                <span className="block text-xs break-words text-muted-foreground">
                                    {[
                                        draft.documentName !== draft.name && draft.documentName,
                                        `Versión ${draft.version}`,
                                        draft.processId !== processId && draft.processName,
                                        formatSavedAt(draft.savedAtUtc),
                                    ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </span>
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                        </Link>
                    </li>
                ))}
            </ul>
            <p className="text-xs text-muted-foreground">Solo tú los ves. Cuando los termines quedan como registros.</p>
        </section>
    )
}
