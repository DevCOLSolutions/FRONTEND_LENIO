"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { useAssignClassTeachers } from "@/hooks/academic/use-school-classes"
import { bySubject, loadText, teacherChanges, type WorkloadClass } from "@/lib/academic/workload"
import { getApiErrorMessage } from "@/lib/api/translator"
import { normalizeText } from "@/lib/normalizeText"

interface AssignClassesDialogProps {
    teacher: { id: string; name: string }
    classes: WorkloadClass[]
    teacherNames: Record<string, string>
    onClose: () => void
}

/** Elige las clases de un docente: una fila por asignatura y un botón por curso. */
export function AssignClassesDialog({ teacher, classes, teacherNames, onClose }: AssignClassesDialogProps) {
    const assign = useAssignClassTeachers()
    const [chosen, setChosen] = useState(() => new Set(classes.filter((c) => c.teacherId === teacher.id).map((c) => c.id)))
    const [search, setSearch] = useState("")
    const changes = teacherChanges(classes, teacher.id, chosen)
    const groups = bySubject(classes).filter((g) => normalizeText(g.subject).includes(normalizeText(search.trim())))

    const toggle = (id: string) =>
        setChosen((prev) => {
            const next = new Set(prev)
            if (!next.delete(id)) next.add(id)
            return next
        })

    const handleSave = async () => {
        try {
            await assign.mutateAsync(changes)
            sileo.success({ title: "Asignación guardada", description: `${teacher.name} tiene ${chosen.size} ${chosen.size === 1 ? "clase" : "clases"}.` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la asignación", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !assign.isPending && onClose()}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Clases de {teacher.name}</DialogTitle>
                    <DialogDescription>Toca los cursos donde dicta cada asignatura. Los que ya tienen otro docente aparecen apagados.</DialogDescription>
                </DialogHeader>
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar asignatura" aria-label="Buscar asignatura" />
                <ul className="max-h-[50vh] divide-y divide-border overflow-y-auto rounded-lg border border-border">
                    {groups.length === 0 && <li className="p-4 text-sm text-muted-foreground">No encontramos asignaturas con ese nombre.</li>}
                    {groups.map((g) => (
                        <li key={g.subject} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start">
                            <span className="pt-1 text-sm text-foreground sm:w-52 sm:shrink-0">{g.subject}</span>
                            <span className="flex flex-wrap gap-1">
                                {g.classes.map((c) => {
                                    const on = chosen.has(c.id)
                                    const other = c.teacherId && c.teacherId !== teacher.id ? teacherNames[c.teacherId] : null
                                    return (
                                        <Button
                                            key={c.id}
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            aria-pressed={on}
                                            aria-label={other ? `${c.name}, a cargo de ${other}` : c.name}
                                            title={other ? `A cargo de ${other}` : undefined}
                                            disabled={Boolean(other) || assign.isPending}
                                            onClick={() => toggle(c.id)}
                                            className={cn("h-7 px-2 text-xs", on ? "border-primary bg-accent" : "text-muted-foreground")}
                                        >
                                            {c.course}
                                        </Button>
                                    )
                                })}
                            </span>
                        </li>
                    ))}
                </ul>
                <DialogFooter className="sm:items-center">
                    <p className="text-sm text-muted-foreground sm:mr-auto" aria-live="polite">
                        {loadText(classes.filter((c) => chosen.has(c.id)))}
                    </p>
                    <Button variant="outline" onClick={onClose} disabled={assign.isPending}>
                        Cancelar
                    </Button>
                    <Button onClick={handleSave} disabled={changes.length === 0 || assign.isPending}>
                        {assign.isPending && <Loader2 className="size-4 animate-spin" />}
                        Guardar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
