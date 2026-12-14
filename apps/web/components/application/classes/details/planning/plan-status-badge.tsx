import { Badge } from "@workspace/ui/components/badge"
import type { TemplateInstanceStatus } from "@/types/builderTemplate/template-instance"

const STATUS = {
    pendiente: { label: "Sin empezar", variant: "outline" },
    en_progreso: { label: "En progreso", variant: "info" },
    finalizada: { label: "Finalizada", variant: "success" },
} as const

export function PlanStatusBadge({ status }: { status: TemplateInstanceStatus }) {
    const s = STATUS[status]
    return <Badge variant={s.variant}>{s.label}</Badge>
}
