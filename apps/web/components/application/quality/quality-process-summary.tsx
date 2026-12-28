import { Badge } from "@workspace/ui/components/badge"
import { PROCESS_KIND_LABEL } from "@/lib/quality"
import type { QualityProcess } from "@/types/quality"

/** Qué proceso es y qué se puede hacer con él. */
export function QualityProcessSummary({ process, actions }: { process: QualityProcess; actions?: React.ReactNode }) {
    return (
        <header className="space-y-3">
            <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                    {PROCESS_KIND_LABEL[process.kind]}
                    {process.code && ` · ${process.code}`}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-foreground">{process.name}</h2>
                    {process.isRetired && <Badge variant="secondary">Retirado</Badge>}
                </div>
            </div>
            {actions}
        </header>
    )
}

export function Datum({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
    return (
        <div className={className}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm break-words whitespace-pre-line text-foreground">{children}</dd>
        </div>
    )
}
