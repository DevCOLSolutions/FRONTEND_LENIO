import { describe, expect, it } from "vitest"
import { isWorkspaceEntryReady, type WorkspaceEntryState } from "./workspace-entry-ready"

const settled: WorkspaceEntryState = {
    userPending: false,
    workspacePending: false,
    yearsLoading: false,
    periodsLoading: false,
    hasYear: true,
    yearClassesPending: false,
    homeClassesPending: false,
    documentsPending: false,
}

describe("isWorkspaceEntryReady", () => {
    it("abre cuando todo llegó", () => {
        expect(isWorkspaceEntryReady(settled)).toBe(true)
    })

    it.each([
        ["el perfil", { userPending: true }],
        ["el espacio", { workspacePending: true }],
        ["los años", { yearsLoading: true }],
        ["los periodos", { periodsLoading: true }],
        ["las clases del año", { yearClassesPending: true }],
        ["las clases de la portada", { homeClassesPending: true }],
        ["los documentos", { documentsPending: true }],
    ])("espera si falta %s", (_name, patch) => {
        expect(isWorkspaceEntryReady({ ...settled, ...patch })).toBe(false)
    })

    it("sin año escolar no espera unas clases que nunca se piden", () => {
        expect(isWorkspaceEntryReady({ ...settled, hasYear: false, yearClassesPending: true })).toBe(true)
    })
})
