import { DesempenoAcademico } from "@/types/student"

export const desempenoConfig: Record<DesempenoAcademico, { label: string; className: string }> = {
    bajo: { label: "Bajo", className: "bg-destructive-subtle text-destructive" },
    basico: { label: "Básico", className: "bg-warning-subtle text-warning" },
    alto: { label: "Alto", className: "bg-info-subtle text-info" },
    superior: { label: "Superior", className: "bg-success-subtle text-success" },
}

/** Sin notas registradas no hay desempeño: la nota 0 significa "aún no evaluado", no un desempeño bajo. */
export const sinNotasConfig = { label: "Sin notas", className: "bg-muted text-muted-foreground" }
