import { Badge } from "@workspace/ui/components/badge"
import { documentStatuses } from "@/lib/quality-documents"
import type { QualityDocument } from "@/types/quality"

/** En qué va un documento: borrador, en revisión, devuelto, su versión vigente o retirado. */
export function QualityDocumentStatus({ document }: { document: QualityDocument }) {
    return (
        <span className="flex flex-wrap gap-1.5">
            {documentStatuses(document).map((status) => (
                <Badge key={status.label} variant={status.tone}>
                    {status.label}
                </Badge>
            ))}
        </span>
    )
}
