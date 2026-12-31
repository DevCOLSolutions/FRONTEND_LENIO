"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { FileText, GraduationCap } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { useCourseReportCards } from "@/hooks/academic/use-report-cards"
import { useSchoolYear } from "@/hooks/academic/use-school-year"
import { usePublishedVersion } from "@/hooks/builderTemplate/use-published-version"
import { useTemplates, type TemplateListItem } from "@/hooks/builderTemplate/use-templates"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { StudentReportCard } from "@/lib/builderTemplate/report-card/course-report-cards"
import { issuedSheet, type IssuedReportCard, type ReportCardSheet } from "@/lib/builderTemplate/report-card/issued-report-cards"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { CourseGroup } from "@/types/academic-hierarchy"
import type { AcademicPeriodItem, AcademicYear } from "@/types/academic-year"
import { LabeledSelect } from "./labeled-select"
import { ReportCardIssues } from "./report-card-issues"
import { ReportCardStudents } from "./report-card-students"
import { ReportCardsDialog } from "./report-cards-dialog"

const NO_PERIODS: AcademicPeriodItem[] = []

/** Los boletines del colegio: se elige el curso y el periodo, se ve qué falta y se imprimen todos. */
export function ReportCardsView() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const canManage = useSchoolPermission("ManageAcademics")
    const { year } = useSchoolYear()
    const { data: allCourses } = useCourseGroups(undefined, year?.id)
    const templates = useTemplates({ kind: "boletin" })
    const courses = useMemo(
        () => (allCourses ?? []).filter((c) => c.isActive !== false).sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true })),
        [allCourses]
    )
    const designs = useMemo(() => (templates.data ?? []).filter((t) => t.tienePublicada), [templates.data])
    const periods = year?.temporality?.periods ?? NO_PERIODS

    if (!canManage) return <EmptyState icon={<GraduationCap />} title="Los boletines los genera quien organiza lo académico" description="Rectoría, coordinación o la administración del colegio." />
    if (templates.isError) return <ErrorState description={getApiErrorMessage(templates.error)} onRetry={() => templates.refetch()} />
    if (!year || !allCourses || !templates.data) return <Skeleton className="h-64 w-full rounded-lg" />
    if (courses.length === 0 || periods.length === 0) {
        return <EmptyState icon={<GraduationCap />} title="Todavía no hay boletines por generar" description="El año lectivo necesita cursos y periodos." />
    }
    if (designs.length === 0) {
        return (
            <EmptyState
                icon={<FileText />}
                title="Primero publica el diseño del boletín"
                description="Lo creas en Lenio Lab a partir de una plantilla lista y lo publicas. Después lo usamos aquí con las notas de cada estudiante."
                action={<Button asChild size="sm"><Link href={`/w/${nanoId}/lab`}>Ir a Lenio Lab</Link></Button>}
            />
        )
    }
    return <CourseCards key={year.id} year={year} courses={courses} periods={periods} designs={designs} />
}

interface CourseCardsProps {
    year: AcademicYear
    courses: CourseGroup[]
    periods: AcademicPeriodItem[]
    designs: TemplateListItem[]
}

function CourseCards({ year, courses, periods, designs }: CourseCardsProps) {
    const [courseId, setCourseId] = useState(courses[0]!.publicId ?? courses[0]!.id)
    const [period, setPeriod] = useState(year.currentPeriod?.periodNumber ?? periods[0]!.periodNumber)
    const [designId, setDesignId] = useState(designs[0]!.id)
    const [open, setOpen] = useState<ReportCardSheet[]>([])
    const cards = useCourseReportCards(courseId, period)
    const design = usePublishedVersion(designId)
    const workspace = useWorkspaceStore((s) => s.active)

    const openPreview = (students: StudentReportCard[]) => {
        if (!cards.data || !design.data) return
        const { root, canvas } = design.data
        const date = new Date().toLocaleDateString("es-CO")
        setOpen(students.map((student) => ({ key: student.id, header: cards.data, student, school: workspace, date, root, canvas, isDraft: true })))
    }
    const openIssued = (issued: IssuedReportCard[]) => setOpen(issued.map((card) => issuedSheet(cards.data!.issued, card)))

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-3">
                <LabeledSelect id="report-course" label="Curso" value={courseId} onChange={setCourseId} options={courses.map((c) => ({ value: c.publicId ?? c.id, label: c.name }))} />
                <LabeledSelect id="report-period" label="Periodo" value={String(period)} onChange={(v) => setPeriod(Number(v))} options={periods.map((p) => ({ value: String(p.periodNumber), label: p.name }))} />
                <LabeledSelect id="report-design" label="Diseño del boletín" value={designId} onChange={setDesignId} options={designs.map((d) => ({ value: d.id, label: d.nombre }))} />
            </div>
            {design.isError && <ErrorState description={getApiErrorMessage(design.error)} onRetry={() => design.refetch()} />}
            {cards.isError ? (
                <ErrorState description={getApiErrorMessage(cards.error)} onRetry={() => cards.refetch()} />
            ) : !cards.data ? (
                <Skeleton className="h-64 w-full rounded-lg" />
            ) : (
                <>
                    <ReportCardIssues issues={cards.data.issues} isDraft={cards.data.isDraft} />
                    {cards.data.students.length === 0 && cards.data.issued.cards.length === 0 ? (
                        <EmptyState icon={<GraduationCap />} title="Este curso no tiene estudiantes" description="Matricúlalos en el curso para generar sus boletines." />
                    ) : (
                        <ReportCardStudents
                            cards={cards.data}
                            courseId={courseId}
                            period={period}
                            design={{ id: designId, name: designs.find((d) => d.id === designId)?.nombre ?? "" }}
                            canPreview={Boolean(design.data)}
                            onPreview={openPreview}
                            onOpenIssued={openIssued}
                        />
                    )}
                    <ReportCardsDialog title={`Boletines de ${cards.data.course} · ${cards.data.period}`} sheets={open} onClose={() => setOpen([])} />
                </>
            )}
        </>
    )
}
