import { describe, expect, it } from "vitest"
import { workspaceCreationOptions } from "./workspace-creation"
import type { Workspace } from "@/types/workspace"

const ws = (extra: Partial<Workspace>): Workspace => ({ nanoId: "x", name: "x", type: "personal", ...extra })

describe("workspaceCreationOptions", () => {
    it("puede crear personales mientras no llegue al tope de su plan", () => {
        const o = workspaceCreationOptions([ws({ type: "personal" })], 3)
        expect(o.personal).toEqual({ allowed: true, used: 1, max: 3 })
    })

    it("no puede crear personales al llegar al tope", () => {
        expect(workspaceCreationOptions([ws({ type: "Personal" })], 1).personal.allowed).toBe(false)
    })

    it("sin espacio personal, solo institucional: puede crear uno personal", () => {
        const o = workspaceCreationOptions([ws({ type: "institutional", myRole: "Member" })], 1)
        expect(o.personal).toEqual({ allowed: true, used: 0, max: 1 })
    })

    it("con una prueba institucional propia activa no puede crear otra", () => {
        const o = workspaceCreationOptions([ws({ type: "institutional", myRole: "Owner", subscriptionStatus: "Trialing" })], 1)
        expect(o.institutional.allowed).toBe(false)
    })

    it("la prueba de otra persona no cuenta", () => {
        const o = workspaceCreationOptions([ws({ type: "institutional", myRole: "Member", subscriptionStatus: "Trialing" })], 1)
        expect(o.institutional.allowed).toBe(true)
    })

    it("sin plan conocido no bloquea", () => {
        expect(workspaceCreationOptions([ws({})], undefined).personal).toEqual({ allowed: true, used: 1, max: null })
    })
})
