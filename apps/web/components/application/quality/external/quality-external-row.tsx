import Link from "next/link"
import { ChevronRight, Landmark } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { externalStatuses } from "@/lib/quality-external"
import type { QualityExternalDocument } from "@/types/quality-external"
import { QualityExternalOpen } from "./quality-external-open"

export const QualityExternalIcon = () => <Landmark aria-hidden className="size-6 shrink-0 text-muted-foreground" />

/** Un externo en la lista de su proceso. Quien trabaja en él entra a su página; los demás van al enlace o al archivo. */
export function QualityExternalRow({ document, processId, href }: { document: QualityExternalDocument; processId: string; href: string }) {
    const { current } = document
    const main = document.processes.find((p) => p.isMain)
    const content = (
        <>
            <QualityExternalIcon />
            <span className="min-w-0 flex-1 space-y-1">
                <span className="block text-sm font-medium break-words text-foreground">{document.name}</span>
                <span className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">Externo</Badge>
                    {document.takesPart &&
                        externalStatuses(document).map((status) => (
                            <Badge key={status.label} variant={status.tone}>
                                {status.label}
                            </Badge>
                        ))}
                </span>
                <span className="block text-xs break-words text-muted-foreground">
                    {[
                        current?.reference,
                        document.issuer,
                        document.copyLocation && `La copia está en: ${document.copyLocation}`,
                        main?.publicId !== processId && (main ? `Relacionado, es de ${main.name}` : "Relacionado"),
                    ]
                        .filter(Boolean)
                        .join(" · ")}
                </span>
            </span>
        </>
    )
    return document.takesPart ? (
        <Link href={href} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
            {content}
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </Link>
    ) : (
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="flex min-w-48 flex-1 items-center gap-3">{content}</div>
            {current && (
                <div className="flex flex-wrap gap-2">
                    <QualityExternalOpen documentId={document.publicId} editionId={current.editionId} officialUrl={current.officialUrl} hasFile={current.hasFile} />
                </div>
            )}
        </div>
    )
}
