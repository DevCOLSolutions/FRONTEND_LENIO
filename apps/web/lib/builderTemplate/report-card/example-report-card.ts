import type { Workspace } from "@/types/workspace"
import { levelNameOf, type ReportCardArea, type ReportCardData, type ReportCardSubject } from "./report-card-data"

const SCALE = [
    { name: "Bajo", min: 1.0, max: 2.9 },
    { name: "Básico", min: 3.0, max: 3.9 },
    { name: "Alto", min: 4.0, max: 4.5 },
    { name: "Superior", min: 4.6, max: 5.0 },
]

const levelOf = (score: number) => levelNameOf(score, SCALE)

const subject = (name: string, teacher: string, previous: number, score: number, absences: number, descriptor: string, extra: Partial<ReportCardSubject> = {}): ReportCardSubject => ({
    name, teacher, score, absences, previous: [previous], level: levelOf(score), passing: score >= 3, descriptors: [descriptor], ...extra,
})

const average = (scores: (number | null)[]) => Math.round((scores.reduce<number>((sum, s) => sum + (s ?? 0), 0) / scores.length) * 10) / 10

const area = (name: string, ...subjects: ReportCardSubject[]): ReportCardArea => {
    const score = average(subjects.map((s) => s.score))
    return { name, score, level: levelOf(score), passing: score >= 3, previous: [average(subjects.map((s) => s.previous[0] ?? null))], subjects }
}

const AREAS = [
    area("Matemáticas",
        subject("Matemáticas", "Andrés Rojas", 3.4, 3.8, 1, "Resuelve problemas con números enteros y explica el procedimiento."),
        subject("Geometría", "Andrés Rojas", 3.9, 4.2, 0, "Reconoce y construye polígonos con sus propiedades.")),
    area("Humanidades",
        subject("Lengua Castellana", "Marta Gil", 4.3, 4.6, 0, "Comprende textos narrativos e identifica sus elementos.", { observation: "Participa con gusto en las lecturas." }),
        subject("Inglés", "Paula Vera", 2.6, 3.0, 2, "Describe rutinas diarias con vocabulario básico.", { recovered: true })),
    area("Ciencias Naturales", subject("Ciencias Naturales", "Luis Mora", 4.0, 4.1, 0, "Explica las funciones de la célula y sus partes.")),
    area("Ciencias Sociales", subject("Ciencias Sociales", "Diana Peña", 3.7, 4.0, 1, "Ubica las primeras civilizaciones y sus aportes.")),
    area("Educación Artística", subject("Educación Artística", "Jorge Ruiz", 4.8, 4.7, 0, "Usa el color y la forma para expresar ideas propias.")),
    area("Educación Física", subject("Educación Física", "Camila Ortiz", 4.5, 4.8, 0, "Mejora su coordinación y respeta las reglas del juego.")),
    area("Tecnología e Informática", subject("Tecnología e Informática", "Óscar Díaz", 3.1, 2.8, 3, "Presenta dificultades para organizar información en tablas.")),
]

/** Un estudiante inventado, para ver el boletín mientras se diseña. */
export const EXAMPLE_REPORT_CARD: ReportCardData = {
    period: "Periodo 2",
    previousPeriods: ["P1"],
    decimals: 1,
    areas: AREAS,
    average: average(AREAS.map((a) => a.score)),
    rank: { position: 8, total: 30 },
    scale: SCALE,
}

const NOT_SET = "(sin registrar)"

/** Los datos del colegio son los reales; los del estudiante, de ejemplo. */
export function exampleReportCardVariables(workspace: Workspace | null | undefined, today: string): Record<string, string> {
    return {
        estudiante: "Valentina Ejemplo Pérez",
        documento: "1.000.000.000",
        curso: "6A",
        director: "Marta Gil",
        periodo: EXAMPLE_REPORT_CARD.period,
        anio: today.slice(-4),
        fecha: today,
        institucion: workspace?.institutionName || workspace?.name || NOT_SET,
        nit: workspace?.nit || NOT_SET,
        dane: workspace?.daneCode || NOT_SET,
    }
}
