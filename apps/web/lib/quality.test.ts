import { describe, expect, it } from "vitest"
import { buildQualityTree, childKind, historyDetails, historyTitle, qualityEntry, showsQualityInMenu } from "./quality"
import type { QualityHistoryEntry, QualityProcess, QualityStatus } from "@/types/quality"

const process = (publicId: string, parentPublicId: string | null, sortOrder: number): QualityProcess => ({
    publicId,
    parentPublicId,
    sortOrder,
    kind: parentPublicId ? "Process" : "Group",
    name: publicId,
    code: null,
    objective: null,
    scope: null,
    responsible: null,
    approver: null,
    yearGrouping: null,
    isRetired: false,
})

const entry = (data: Partial<QualityHistoryEntry>): QualityHistoryEntry => ({
    id: 1,
    action: "Updated",
    target: "QualityProcess",
    targetName: "Gestión académica",
    actor: { userId: "u1", name: "Ana", isMember: true },
    actorCapacity: "Owner",
    occurredAtUtc: "2026-12-27T12:00:00Z",
    changes: [],
    reason: null,
    ...data,
})

const nameOf = (id: string) => (id === "u1" ? "Ana" : undefined)

describe("Lenio Quality", () => {
    it("arma el árbol en el orden del colegio", () => {
        const tree = buildQualityTree([process("b", null, 2), process("a2", "a", 2), process("a1", "a", 1), process("a", null, 1)])
        expect(tree.map((n) => n.publicId)).toEqual(["a", "b"])
        expect(tree[0]!.children.map((n) => n.publicId)).toEqual(["a1", "a2"])
    })

    it("un subproceso no contiene otros", () => {
        expect(childKind(null)).toBe("Group")
        expect(childKind("Group")).toBe("Process")
        expect(childKind("Process")).toBe("Subprocess")
        expect(childKind("Subprocess")).toBeNull()
    })

    it("abre lo que corresponde a cada persona", () => {
        const status: QualityStatus = { isAvailable: true, status: "Active", canActivate: false, canManage: true, canOpen: true, activatedAtUtc: null }
        expect(showsQualityInMenu(status)).toBe(true)
        expect(showsQualityInMenu({ ...status, status: "Paused" })).toBe(true)
        expect(showsQualityInMenu({ ...status, status: "NotActivated" })).toBe(false)
        expect(qualityEntry(status)).toBe("manage")
        expect(qualityEntry({ ...status, status: "NotActivated", canManage: false, canOpen: false, canActivate: true })).toBe("setup")
        expect(qualityEntry({ ...status, canManage: false })).toBe("member")
        expect(showsQualityInMenu({ ...status, canManage: false })).toBe(true)
        expect(showsQualityInMenu({ ...status, canManage: false, canOpen: false })).toBe(false)
        expect(showsQualityInMenu(undefined)).toBe(false)
    })

    it("cuenta el historial con nombres, no con identificadores", () => {
        expect(historyTitle(entry({ action: "Retired" }), nameOf)).toBe("Retiró «Gestión académica»")
        expect(historyTitle(entry({ action: "Assigned", changes: [{ field: "userId", after: "u1" }] }), nameOf)).toBe("Nombró administrador de calidad: Ana")
        const details = historyDetails(
            entry({ changes: [{ field: "responsibleUserId", before: "u9", after: "u1" }, { field: "yearGrouping", before: "AcademicYear", after: "CalendarYear" }, { field: "visibleToMembers", before: "False", after: "True" }] }),
            nameOf
        )
        expect(details).toEqual([
            { label: "Responsable", before: "Una persona que ya no está en el espacio", after: "Ana" },
            { label: "Agrupación por año", before: "Año lectivo", after: "Año calendario" },
            { label: "Quién lo ve", before: "Solo la administración", after: "Todos los miembros" },
        ])
        expect(historyDetails(entry({ target: "QualityDocument", changes: [{ field: "approverUserId", before: null, after: "u1" }, { field: "nextReviewOn", before: null, after: "2027-01-26" }] }), nameOf)).toEqual([
            { label: "Quién aprueba", before: "Sin asignar", after: "Ana" },
            { label: "Próxima revisión", before: "Vacío", after: "26 de enero de 2027" },
        ])
    })

    it("cuenta los cambios de un documento con el nombre de sus procesos", () => {
        const moved = entry({ target: "QualityDocument", targetName: "Manual.pdf", changes: [{ field: "mainProcess", before: "p1", after: "p9" }, { field: "relatedProcess", before: null, after: "p1" }, { field: "relatedProcess", before: "p2", after: null }] })
        expect(historyTitle({ ...moved, action: "Approved", changes: [{ field: "version", after: "2" }] }, nameOf)).toBe("Aprobó el documento «Manual.pdf», versión 2")
        const processName = (id: string) => ({ p1: "Académica", p2: "Matrículas" })[id]
        expect(historyTitle(moved, nameOf)).toBe("Cambió el documento «Manual.pdf»")
        expect(historyDetails(moved, nameOf, processName)).toEqual([
            { label: "Proceso principal", before: "Académica", after: "Un proceso" },
            { label: "Relacionado con Académica", before: "No", after: "Sí" },
            { label: "Relacionado con Matrículas", before: "Sí", after: "No" },
        ])
    })

    it("dice si el año de los registros se elige en cada proceso", () => {
        const rule = entry({ target: "QualityYearRule", changes: [{ field: "yearGrouping", before: "PerProcess", after: "AcademicYear" }] })
        expect(historyTitle(rule, nameOf)).toBe("Cambió el año de los registros")
        expect(historyDetails(rule, nameOf)).toEqual([{ label: "Agrupación por año", before: "Se elige en cada proceso", after: "Año lectivo" }])
    })

    it("cuenta los cambios de un registro sin mostrar el nombre de los reservados", () => {
        const record = { target: "QualityRecord", targetName: "Acta 04" } as const
        expect(historyTitle(entry({ ...record, action: "Voided" }), nameOf)).toBe("Anuló el registro «Acta 04»")
        expect(historyTitle(entry({ ...record, action: "Created", targetName: null }), nameOf)).toBe("Agregó un registro reservado")
        expect(historyDetails(entry({ ...record, changes: [{ field: "recordViewer", before: null, after: "u1" }, { field: "visibleToAll", before: "True", after: "False" }] }), nameOf)).toEqual([
            { label: "Ana también lo ve", before: "No", after: "Sí" },
            { label: "Todo el colegio", before: "Sí", after: "No" },
        ])
    })
})
