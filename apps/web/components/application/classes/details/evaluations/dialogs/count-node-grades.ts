import { GradebookCellEntry, GradebookColumn } from "@/types/gradebook"

/** Notas puestas en un nodo y en todo lo que cuelga de él */
export function countNodeGrades(node: GradebookColumn, columns: GradebookColumn[], grades: GradebookCellEntry[]): number {
    const ids = new Set<string>()
    const visit = (current: GradebookColumn) => {
        if (ids.has(current.id)) return
        for (const id of [current.id, current.publicId, current.nodeId, current.evaluationNodeId, ...(current.aliases ?? [])]) {
            if (id) ids.add(id)
        }
        columns.filter((c) => c.parentId === current.id || c.parentNodeId === current.id).forEach(visit)
    }
    visit(node)
    return grades.filter((grade) => ids.has(grade.nodeId) && grade.score != null).length
}
