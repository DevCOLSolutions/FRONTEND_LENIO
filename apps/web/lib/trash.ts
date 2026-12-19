import { BookOpen, CalendarDays, ClipboardList, FileText, type LucideIcon } from "lucide-react"
import type { TrashItem, TrashKind } from "@/types/trash"

export const TRASH_KIND_META: Record<TrashKind, { label: string; plural: string; icon: LucideIcon }> = {
    academicYear: { label: "Año escolar", plural: "Años escolares", icon: CalendarDays },
    class: { label: "Clase", plural: "Clases", icon: BookOpen },
    classAssignment: { label: "Tarea", plural: "Tareas", icon: ClipboardList },
    repositoryNode: { label: "Archivo", plural: "Archivos", icon: FileText },
}

export const TRASH_KINDS = Object.keys(TRASH_KIND_META) as TrashKind[]

/** Cuando faltan estos días o menos, el aviso de tiempo restante se destaca. */
export const TRASH_PURGE_SOON_DAYS = 3

export function daysLeftLabel(days: number): string {
    if (days <= 0) return "Se borra hoy"
    if (days === 1) return "Queda 1 día"
    return `Quedan ${days} días`
}

export const isPurgeSoon = (days: number) => days <= TRASH_PURGE_SOON_DAYS

/** Etiqueta del tipo de un elemento: una carpeta del repositorio se llama «Carpeta», no «Archivo». */
export function trashItemLabel(item: Pick<TrashItem, "kind" | "name" | "nodeType">): string {
    if (item.kind === "repositoryNode") {
        const folder = item.nodeType ? item.nodeType.toLowerCase() === "folder" : !item.name.includes(".")
        if (folder) return "Carpeta"
    }
    return TRASH_KIND_META[item.kind].label
}

export function countByKind(items: TrashItem[]): Record<TrashKind, number> {
    const counts: Record<TrashKind, number> = { academicYear: 0, class: 0, classAssignment: 0, repositoryNode: 0 }
    for (const item of items) counts[item.kind] += 1
    return counts
}

export function filterTrash(items: TrashItem[], kind: TrashKind | "all"): TrashItem[] {
    return kind === "all" ? items : items.filter((i) => i.kind === kind)
}

/** Qué pasa al restaurar, para decírselo a quien restaura. */
export function restoreNote(kind: TrashKind): string | undefined {
    if (kind === "academicYear") return "Vuelve como año en planeación."
    if (kind === "class") return "Vuelve archivada: puedes desarchivarla desde Clases."
    return undefined
}

/** Lo que se pierde al borrar definitivamente. */
export function purgeWarning(kind: TrashKind): string {
    switch (kind) {
        case "academicYear":
            return "Se borra el año y sus periodos."
        case "class":
            return "Se borra la clase con todo lo que tiene: estudiantes inscritos, evaluaciones, notas, asistencia, tareas y archivos."
        case "classAssignment":
            return "Se borra la tarea con sus entregas y calificaciones."
        case "repositoryNode":
            return "Se borra el archivo o la carpeta con todo su contenido."
    }
}
