"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { CourseDirectors } from "@/components/application/academic/teachers/course-directors"
import { InvitationActions } from "@/components/application/academic/teachers/invitation-actions"
import { InviteTeachersDialog } from "@/components/application/academic/teachers/invite-teachers-dialog"
import { PendingBadge } from "@/components/application/academic/teachers/pending-badge"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useSchoolTeachers } from "@/hooks/academic/use-school-teachers"
import { useClases } from "@/hooks/classes/use-clases"
import { bySubject, loadText, workloadClasses, type WorkloadClass } from "@/lib/academic/workload"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { normalizeText } from "@/lib/normalizeText"
import { useWorkspaceStore } from "@/store/workspace-store"
import { AssignClassesDialog } from "./assign-classes-dialog"
import { MissingClassesNotice } from "./missing-classes-notice"

/** Asignación académica: qué clases tiene cada docente, cuáles siguen sin docente y quién dirige cada curso. */
export function WorkloadTab() {
    const { selectedYear } = useAcademicYears()
    const canManage = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const { teachers, isLoading: isLoadingTeachers } = useSchoolTeachers()
    const { data, isLoading: isLoadingClasses, isError } = useClases({ academicYearPublicId: selectedYear?.id, enabled: Boolean(selectedYear) })
    const opensDirectors = useSearchParams().get("tab") === "directors"
    const [search, setSearch] = useState("")
    const [editing, setEditing] = useState<string | null>(null)

    const classes = useMemo(() => workloadClasses(data?.items ?? [], teachers.map((t) => t.id)), [data, teachers])
    const names = useMemo(() => Object.fromEntries(teachers.map((t) => [t.id, t.name])), [teachers])

    if (isLoadingTeachers || isLoadingClasses) return <Skeleton className="h-72 w-full rounded-lg" />
    if (isError) return <p className="rounded-lg border border-border bg-card p-6 text-sm text-foreground">No pudimos cargar las clases. Actualiza la página.</p>

    const query = normalizeText(search.trim())
    const unassigned = classes.filter((c) => !c.teacherId)
    const visible = teachers
        .map((t) => ({ ...t, classes: classes.filter((c) => c.teacherId === t.id) }))
        .filter((t) => normalizeText([t.name, t.email, ...t.classes.map((c) => c.name)].join(" ")).includes(query))
    const teacher = teachers.find((t) => t.id === editing)

    return (
        <Tabs defaultValue={opensDirectors ? "directors" : "teachers"} className="space-y-4">
            <MissingClassesNotice yearId={selectedYear?.id} />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <TabsList>
                    <TabsTrigger value="teachers">Clases por docente</TabsTrigger>
                    <TabsTrigger value="directors">Directores de curso</TabsTrigger>
                </TabsList>
                {canManage && <InviteTeachersDialog />}
            </div>

            <TabsContent value="teachers" className="space-y-4">
                <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar docente o clase"
                    aria-label="Buscar docente o clase"
                    className="sm:max-w-sm"
                />

                <section className="space-y-2 rounded-lg border border-border bg-muted/30 p-4" aria-live="polite">
                    <h2 className="text-sm font-medium text-foreground">
                        {classes.length === 0
                            ? "Aún no hay clases en este año lectivo"
                            : unassigned.length === 0
                              ? `Las ${classes.length} clases tienen docente`
                              : `${unassigned.length} de ${classes.length} clases sin docente`}
                    </h2>
                    {unassigned.length > 0 && <ClassSummary classes={unassigned} />}
                </section>

                <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                    {visible.length === 0 && <li className="p-6 text-sm text-muted-foreground">No encontramos docentes ni clases con eso.</li>}
                    {visible.map((t) => (
                        <li key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0 space-y-1 sm:w-60 sm:shrink-0">
                                <p className="truncate text-sm font-medium text-foreground">{t.name}</p>
                                {t.status === "active" && <p className="truncate text-xs text-muted-foreground">{t.email}</p>}
                                <PendingBadge status={t.status} />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1.5">
                                <p className="text-sm text-muted-foreground">{loadText(t.classes)}</p>
                                <ClassSummary classes={t.classes} />
                            </div>
                            {canManage && (
                                <div className="flex flex-wrap items-center gap-1 self-start sm:self-center">
                                    {t.status !== "active" && <InvitationActions teacher={t} />}
                                    {classes.length > 0 && (
                                        <Button variant="outline" size="sm" onClick={() => setEditing(t.id)}>
                                            {t.classes.length > 0 ? "Cambiar" : "Asignar clases"}
                                        </Button>
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </TabsContent>

            <TabsContent value="directors">
                <CourseDirectors yearId={selectedYear?.id} teachers={teachers} canManage={canManage} />
            </TabsContent>

            {teacher && (
                <AssignClassesDialog key={teacher.id} teacher={teacher} classes={classes} teacherNames={names} onClose={() => setEditing(null)} />
            )}
        </Tabs>
    )
}

function ClassSummary({ classes }: { classes: WorkloadClass[] }) {
    if (classes.length === 0) return null
    return (
        <div className="flex min-w-0 flex-wrap gap-1.5">
            {bySubject(classes).map((g) => (
                <Badge key={g.subject} variant="outline" className="font-normal">
                    {g.subject}: {g.classes.map((c) => c.course).join(", ")}
                </Badge>
            ))}
        </div>
    )
}
