import { Badge } from "@workspace/ui/components/badge"
import type { SchoolTeacher } from "@/lib/academic/school-teachers"

/** Nada para quien ya entró al colegio. */
export function PendingBadge({ status }: { status: SchoolTeacher["status"] }) {
    if (status === "active") return null
    return (
        <Badge variant="outline" className="font-normal text-muted-foreground">
            {status === "pending" ? "Invitación pendiente" : "Invitación vencida"}
        </Badge>
    )
}
