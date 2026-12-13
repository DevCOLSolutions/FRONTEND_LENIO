"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { CourseGroup } from "@/types/academic-hierarchy"
import { SubjectItem } from "@/types/curriculum"
import {
    useCurriculum,
    useCreateSubject,
    useUpdateCurriculumSubject,
    useDeleteCurriculumSubject,
} from "@/hooks/curriculum/use-curriculum"
import { useAcademicGrades } from "@/hooks/academic/use-academic-hierarchy"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    BookOpen,
    Search,
    MoreHorizontal,
    Pencil,
    Trash2,
    Clock,
    Layers,
    Loader2,
    Plus,
} from "lucide-react"
import {
    SubjectCreateDialog,
    SubjectCreateSaveData,
} from "@/components/application/settings/institutional/subject-create-dialog"
import { SubjectEditDialog } from "@/components/application/settings/institutional/subject-edit-dialog"

export interface CourseSubjectsTableProps {
    course: CourseGroup
}

interface SubjectWithArea extends SubjectItem {
    areaName: string
}

export function CourseSubjectsTable({ course }: CourseSubjectsTableProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum({
        academicYear: course.academicYear || undefined,
    })
    const { data: grades = [] } = useAcademicGrades(false)
    const createSubjectMutation = useCreateSubject()
    const updateSubjectMutation = useUpdateCurriculumSubject()
    const deleteSubjectMutation = useDeleteCurriculumSubject()

    const [search, setSearch] = useState("")
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [subjectToEdit, setSubjectToEdit] = useState<SubjectItem | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [subjectToDelete, setSubjectToDelete] = useState<SubjectWithArea | null>(null)

    const gradeId =
        (course as CourseGroup & { academicGradePublicId?: string }).academicGradePublicId ||
        course.academicGradeId ||
        ""
    const areas = useMemo(() => curriculum?.areas || [], [curriculum?.areas])

    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- Las dependencias manuales reflejan el contrato real de la consulta (gradeLevels + grades)
    const availableGrades = useMemo(() => {
        if (curriculum?.gradeLevels && curriculum.gradeLevels.length > 0) {
            return curriculum.gradeLevels.map((gl) => ({
                id: gl.id,
                name: gl.name,
                shortCode: gl.shortCode,
                order: gl.order,
                stage: gl.stage,
            }))
        }
        return grades.map((g) => ({
            id: g.id,
            name: g.name,
            shortCode: g.shortCode,
            order: g.order,
            stage: g.stage,
        }))
    }, [curriculum?.gradeLevels, grades])

    const courseSubjects: SubjectWithArea[] = useMemo(() => {
        const list: SubjectWithArea[] = []
        for (const area of areas) {
            for (const sub of area.subjects || []) {
                const subGrade = sub.gradeId || sub.academicGradeId
                const matchesGrade = !subGrade || subGrade === "all" || subGrade === gradeId
                if (matchesGrade) {
                    list.push({
                        ...sub,
                        areaId: sub.areaId || area.id,
                        areaName: area.name,
                    })
                }
            }
        }
        return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }, [areas, gradeId])

    const filteredSubjects = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return courseSubjects
        return courseSubjects.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.code && s.code.toLowerCase().includes(q)) ||
                s.areaName.toLowerCase().includes(q)
        )
    }, [courseSubjects, search])

    const summary = useMemo(() => {
        const uniqueAreas = new Set(courseSubjects.map((s) => s.areaId))
        const totalHours = courseSubjects.reduce((acc, s) => acc + (s.weeklyHours ?? 0), 0)
        return {
            subjectsCount: courseSubjects.length,
            areasCount: uniqueAreas.size,
            totalHours,
        }
    }, [courseSubjects])

    const handleCreateSubject = async (data: SubjectCreateSaveData) => {
        try {
            const targetArea = areas.find((a) => a.id === data.areaId)
            const nextOrder = (targetArea?.subjects?.length ?? 0) + 1
            await createSubjectMutation.mutateAsync({
                areaId: data.areaId,
                payload: {
                    name: data.name.trim(),
                    order: nextOrder,
                    academicYear: course.academicYear,
                    code: data.code?.trim().toUpperCase() || null,
                    description: data.description?.trim() || null,
                    academicGradeId: data.applyToAllGrades
                        ? null
                        : data.gradeId && data.gradeId !== "all"
                          ? data.gradeId
                          : gradeId || null,
                    weeklyHours: data.weeklyHours,
                    weightPercentage: data.weightPercentage ?? null,
                    isRequiredForAreaApproval: data.isRequiredForAreaApproval ?? false,
                    isMandatory: data.type !== "Optativa",
                },
            })
            setIsCreateOpen(false)
        } catch {
            // Error manejado en hook
        }
    }

    const handleSaveEdit = async (updated: {
        id: string
        areaId: string
        name: string
        code?: string
        description?: string
        gradeId?: string
        weeklyHours: number
        academicYear?: number
        type: "Obligatoria" | "Optativa"
        isActive: boolean
    }) => {
        if (!subjectToEdit) return
        try {
            await updateSubjectMutation.mutateAsync({
                subjectId: updated.id,
                payload: {
                    areaId: updated.areaId,
                    name: updated.name.trim(),
                    order: subjectToEdit.order ?? 1,
                    academicYear: updated.academicYear ?? course.academicYear,
                    code: updated.code?.trim().toUpperCase() || null,
                    description: updated.description?.trim() || null,
                    academicGradeId:
                        updated.gradeId === "all" || !updated.gradeId ? null : updated.gradeId,
                    weeklyHours: updated.weeklyHours,
                    isMandatory: updated.type !== "Optativa",
                    isActive: updated.isActive,
                },
            })
            setIsEditOpen(false)
            setSubjectToEdit(null)
        } catch {
            // Error manejado en hook
        }
    }

    const handleDelete = async () => {
        if (!subjectToDelete) return
        try {
            await deleteSubjectMutation.mutateAsync(subjectToDelete.id)
            setSubjectToDelete(null)
        } catch {
            // Error manejado en hook
        }
    }

    return (
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-medium text-foreground">
                            Plan de estudios del grado
                        </h4>
                        <Badge variant="secondary" className="text-xs font-normal">
                            {summary.subjectsCount} {summary.subjectsCount === 1 ? "asignatura" : "asignaturas"}
                        </Badge>
                        <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                            {summary.areasCount} {summary.areasCount === 1 ? "área" : "áreas"} · {summary.totalHours}h/sem
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Asignaturas anuales que cursa {course.academicGradeName || "este grado"} en el año lectivo {course.academicYear}.
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <div className="relative w-full sm:w-56">
                        <Search className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar asignatura o área..."
                            className="pl-8"
                        />
                    </div>

                    {nanoId && (
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/w/${nanoId}/academic/subjects?grade=${gradeId}&view=grades`}>
                                Ver malla anual
                            </Link>
                        </Button>
                    )}

                    <Button
                        size="sm"
                        onClick={() => setIsCreateOpen(true)}
                        disabled={areas.length === 0}
                        className="gap-1.5"
                    >
                        <Plus className="size-4" />
                        <span>Asignar asignatura</span>
                    </Button>
                </div>
            </div>

            {isLoadingCurriculum ? (
                <div className="py-12 flex flex-col items-center justify-center text-muted-foreground gap-2">
                    <Loader2 className="size-5 animate-spin text-foreground" />
                    <span className="text-xs">Cargando asignaturas del curso...</span>
                </div>
            ) : filteredSubjects.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                    <div className="size-9 rounded-lg border border-border bg-muted/20 flex items-center justify-center mx-auto text-muted-foreground">
                        <BookOpen className="size-4" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">
                            {search
                                ? "Sin coincidencias en la búsqueda"
                                : "Sin asignaturas configuradas para este grado"}
                        </p>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            {search
                                ? "Intenta con otro término o limpia el buscador."
                                : `Agrega las asignaturas que estudiará ${course.academicGradeName || "este grado"} durante el año ${course.academicYear}.`}
                        </p>
                    </div>
                    {!search && areas.length > 0 && (
                        <Button size="sm" variant="outline" onClick={() => setIsCreateOpen(true)} className="gap-1.5">
                            <Plus className="size-4" />
                            <span>Asignar primera asignatura</span>
                        </Button>
                    )}
                </div>
            ) : (
                <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-b border-border bg-muted/20 hover:bg-muted/20">
                                <TableHead className="text-xs h-9">Asignatura</TableHead>
                                <TableHead className="text-xs h-9">Área curricular</TableHead>
                                <TableHead className="text-xs h-9 text-center">Carácter</TableHead>
                                <TableHead className="text-xs h-9 text-center">Intensidad horaria</TableHead>
                                <TableHead className="text-xs h-9 text-center">Estado</TableHead>
                                <TableHead className="text-xs h-9 text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredSubjects.map((sub) => (
                                <TableRow key={sub.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors">
                                    <TableCell className="py-2.5 px-3">
                                        <div className="flex items-center gap-2">
                                            {sub.code && (
                                                <Badge
                                                    variant="outline"
                                                    className="font-mono text-xs border-border bg-muted/30 text-muted-foreground"
                                                >
                                                    {sub.code}
                                                </Badge>
                                            )}
                                            <span className="text-sm font-medium text-foreground">
                                                {sub.name}
                                            </span>
                                            {(!sub.gradeId && !sub.academicGradeId) && (
                                                <Badge variant="secondary" className="text-xs font-normal text-muted-foreground">
                                                    Todos los grados
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>

                                    <TableCell className="py-2.5 px-3 text-xs text-muted-foreground">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Layers className="size-3.5 text-muted-foreground" />
                                            {sub.areaName}
                                        </span>
                                    </TableCell>

                                    <TableCell className="py-2.5 px-3 text-center">
                                        <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                                            {sub.isMandatory === false || sub.type === "Optativa" ? "Optativa" : "Obligatoria"}
                                        </Badge>
                                    </TableCell>

                                    <TableCell className="py-2.5 px-3 text-xs text-center">
                                        <span className="inline-flex items-center gap-1 font-mono text-muted-foreground">
                                            <Clock className="size-3.5 text-muted-foreground" />
                                            {typeof sub.weeklyHours === "number" ? `${sub.weeklyHours}h / sem` : "—"}
                                        </span>
                                    </TableCell>

                                    <TableCell className="py-2.5 px-3 text-center">
                                        <Badge
                                            variant={sub.isActive !== false ? "secondary" : "outline"}
                                            className="text-xs font-normal"
                                        >
                                            {sub.isActive !== false ? "Activa" : "Inactiva"}
                                        </Badge>
                                    </TableCell>

                                    <TableCell className="py-2.5 px-3 text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="text-muted-foreground hover:text-foreground"
                                                >
                                                    <MoreHorizontal className="size-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() => {
                                                        setSubjectToEdit(sub)
                                                        setIsEditOpen(true)
                                                    }}
                                                    className="text-xs gap-2 cursor-pointer"
                                                >
                                                    <Pencil className="size-4 text-muted-foreground" />
                                                    <span>Editar asignatura</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => setSubjectToDelete(sub)}
                                                    className="text-xs gap-2 cursor-pointer text-destructive focus:text-destructive"
                                                >
                                                    <Trash2 className="size-4 text-destructive" />
                                                    <span>Eliminar</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <SubjectCreateDialog
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
                areas={areas}
                availableGrades={availableGrades}
                defaultGradeId={gradeId}
                allowMultiGrade={false}
                academicYearLabel={String(course.academicYear)}
                isSubmitting={createSubjectMutation.isPending}
                onSave={handleCreateSubject}
            />

            <SubjectEditDialog
                open={isEditOpen}
                onOpenChange={(open) => {
                    setIsEditOpen(open)
                    if (!open) setSubjectToEdit(null)
                }}
                subject={subjectToEdit}
                areas={areas}
                availableGrades={availableGrades}
                onSave={handleSaveEdit}
            />

            <Dialog
                open={!!subjectToDelete}
                onOpenChange={(open) => !open && setSubjectToDelete(null)}
            >
                <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold text-foreground">
                            Eliminar asignatura
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            ¿Estás seguro de que deseas eliminar la asignatura <strong className="text-foreground">{subjectToDelete?.name}</strong> del área {subjectToDelete?.areaName}?
                            Si la asignatura está asociada a clases activas, la acción será rechazada para preservar la integridad académica.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSubjectToDelete(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={deleteSubjectMutation.isPending}
                            onClick={handleDelete}
                            className="gap-1.5"
                        >
                            {deleteSubjectMutation.isPending && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            <span>Eliminar asignatura</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
