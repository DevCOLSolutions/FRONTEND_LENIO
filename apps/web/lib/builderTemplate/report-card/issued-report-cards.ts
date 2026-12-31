import { formatDateShort } from "@/lib/dateFormat"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { CourseReportCards, ReportCardHeader, StudentReportCard } from "./course-report-cards"
import type { ReportCardSchool } from "./report-card-variables"

/** Una generación de oficiales: quién, cuándo, y el diseño y los datos del colegio de ese momento. */
export interface ReportCardDelivery {
    id: string
    issuedAtUtc: string
    issuedBy: string | null
    header: ReportCardHeader & { school: ReportCardSchool }
    design: { content: TemplateNode; canvas: TemplateCanvas }
}

export interface IssuedReportCard {
    id: string
    deliveryId: string
    version: number
    student: StudentReportCard
}

export interface IssuedReportCards {
    deliveries: ReportCardDelivery[]
    /** Todas las versiones, primero la más reciente. */
    cards: IssuedReportCard[]
    /** Estudiantes sin oficial, o con datos que cambiaron después. */
    pending: string[]
}

/** Un boletín listo para dibujarse en su papel. */
export interface ReportCardSheet {
    key: string
    header: ReportCardHeader
    student: StudentReportCard
    school: ReportCardSchool | null | undefined
    /** Fecha que muestra el boletín. */
    date: string
    root: TemplateNode
    canvas: TemplateCanvas
    isDraft: boolean
}

/** Un estudiante de la lista, con sus oficiales del más reciente al más antiguo. */
export interface ReportCardRow {
    student: StudentReportCard
    versions: IssuedReportCard[]
    /** Tiene oficial, pero sus notas ya no son las mismas. */
    hasChanged: boolean
    /** Ya no está en el curso; conserva lo que se le entregó. */
    hasLeft: boolean
}

export function reportCardRows({ students, issued }: CourseReportCards): ReportCardRow[] {
    const current = new Set(students.map((s) => s.id))
    const versionsOf = (id: string) => issued.cards.filter((c) => c.student.id === id)
    const left = issued.cards.filter((c, i, all) => !current.has(c.student.id) && all.findIndex((o) => o.student.id === c.student.id) === i)
    return [
        ...students.map((student) => {
            const versions = versionsOf(student.id)
            return { student, versions, hasChanged: versions.length > 0 && issued.pending.includes(student.id), hasLeft: false }
        }),
        ...left.map(({ student }) => ({ student, versions: versionsOf(student.id), hasChanged: false, hasLeft: true })),
    ]
}

export const deliveryOf = (issued: IssuedReportCards, card: IssuedReportCard) => issued.deliveries.find((d) => d.id === card.deliveryId)!

/** «Versión 2 · 31 dic · Carla Ruiz» */
export function versionLabel(issued: IssuedReportCards, card: IssuedReportCard): string {
    const { issuedAtUtc, issuedBy } = deliveryOf(issued, card)
    return [`Versión ${card.version}`, formatDateShort(issuedAtUtc), issuedBy].filter(Boolean).join(" · ")
}

/** El oficial tal como se entregó: con su diseño, su fecha y los datos del colegio de ese día. */
export function issuedSheet(issued: IssuedReportCards, card: IssuedReportCard): ReportCardSheet {
    const { header, design, issuedAtUtc } = deliveryOf(issued, card)
    return {
        key: card.id, header, student: card.student, school: header.school,
        date: new Date(issuedAtUtc).toLocaleDateString("es-CO"), root: design.content, canvas: design.canvas, isDraft: false,
    }
}
