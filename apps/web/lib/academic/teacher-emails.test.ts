import { describe, expect, it } from "vitest"
import { readTeacherEmails } from "./teacher-emails"

describe("correos de docentes", () => {
    it("lee una lista pegada, con comas, líneas y repetidos", () => {
        expect(readTeacherEmails("Ana@colegio.edu.co, luis@colegio.edu.co;\nana@colegio.edu.co\n\n rosa@gmail.com ")).toEqual({
            valid: ["ana@colegio.edu.co", "luis@colegio.edu.co", "rosa@gmail.com"],
            invalid: [],
            personal: ["rosa@gmail.com"],
        })
    })

    it("entiende los nombres que copia el correo", () => {
        expect(readTeacherEmails('Ana Ruiz <ana@colegio.edu.co>, "Luis, Paz" <luis@colegio.edu.co>').valid).toEqual([
            "ana@colegio.edu.co",
            "luis@colegio.edu.co",
        ])
    })

    it("avisa de lo que no es un correo", () => {
        expect(readTeacherEmails("ana@colegio, luis@colegio.edu.co").invalid).toEqual(["ana@colegio"])
        expect(readTeacherEmails("  ").valid).toEqual([])
    })
})
