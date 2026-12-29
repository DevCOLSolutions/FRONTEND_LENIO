import { describe, expect, it } from "vitest"
import type { WorkspaceInvitation, WorkspaceMember } from "@/types/workspace"
import { schoolTeachers, teacherLabel } from "./school-teachers"

const invitation = (publicId: string, email: string, status: string) => ({ publicId, email, status, role: "Member" }) as WorkspaceInvitation

describe("docentes del colegio", () => {
    it("junta a los miembros con quienes aún no aceptan, sin las canceladas ni las aceptadas", () => {
        const teachers = schoolTeachers(
            [{ userId: "u1", fullName: "Ana Ruiz", email: "ana@colegio.test", role: "Owner" } as WorkspaceMember],
            [
                invitation("inv_3", "rosa@colegio.test", "Pending"),
                invitation("inv_2", "luis@colegio.test", "Expired"),
                invitation("inv_1", "eva@colegio.test", "Revoked"),
                invitation("inv_0", "ana@colegio.test", "Accepted"),
            ]
        )
        expect(teachers.map((t) => [t.id, t.status])).toEqual([
            ["u1", "active"],
            ["inv_2", "expired"],
            ["inv_3", "pending"],
        ])
        expect(teachers.map(teacherLabel)).toEqual(["Ana Ruiz", "luis@colegio.test (pendiente)", "rosa@colegio.test (pendiente)"])
    })
})
