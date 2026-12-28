import { Badge } from "@workspace/ui/components/badge"
import { PROCESS_KIND_LABEL, YEAR_GROUPING_LABEL } from "@/lib/quality"
import type { QualityPerson, QualityProcess } from "@/types/quality"

/** Nombre, responsable y objetivo de un proceso. Lo comparten el panel y la vista de los miembros. */
export function QualityProcessSummary({ process, showSetup, actions }: { process: QualityProcess; showSetup?: boolean; actions?: React.ReactNode }) {
    return (
        <>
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
            <dl className="grid gap-4 sm:grid-cols-2">
                <Datum label="Responsable">{personText(process.responsible) ?? "Sin asignar"}</Datum>
                {showSetup && (
                    <Datum label="Quién aprueba">
                        {personText(process.approver) ?? (process.kind === "Group" ? "Quien administra la calidad" : "El del nivel de arriba o quien administra la calidad")}
                    </Datum>
                )}
                {showSetup && process.yearGrouping && <Datum label="Sus registros se agrupan por">{YEAR_GROUPING_LABEL[process.yearGrouping]}</Datum>}
                <Datum label="Objetivo" className="sm:col-span-2">
                    {process.objective || "Sin definir"}
                </Datum>
            </dl>
        </>
    )
}

const personText = (person: QualityPerson | null) => person && `${person.name}${person.isMember ? "" : " (ya no está en el espacio)"}`

export function Datum({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
    return (
        <div className={className}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm break-words whitespace-pre-line text-foreground">{children}</dd>
        </div>
    )
}
