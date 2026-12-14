import { Check, Clock, ShieldCheck, X, type LucideIcon } from "lucide-react"

/** Las cuatro convenciones habituales de asistencia: icono y color propios con tokens semánticos. */
export const STANDARD_ATTENDANCE_MARKS: Record<string, { icon: LucideIcon; className: string }> = {
    PRESENT: { icon: Check, className: "border-success/50 bg-success/10 text-success" },
    LATE: { icon: Clock, className: "border-warning bg-warning/15 text-warning-foreground" },
    ABSENT: { icon: X, className: "border-destructive/50 bg-destructive/10 text-destructive" },
    EXCUSED: { icon: ShieldCheck, className: "border-info/50 bg-info/10 text-info" },
}
