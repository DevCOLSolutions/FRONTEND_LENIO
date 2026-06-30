import { delay, http, HttpResponse } from "msw"

export const authHandlers = [
    http.post("/api/auth/send-otp", async ({ request }) => {
        const { email } = await request.json() as { email: string }

        // Simula usuario existente
        const existingUsers = ["andres@ceti.team"]
        const exists = existingUsers.includes(email)

        return HttpResponse.json({
            exists,
            message: exists ? "OTP de inicio de sesión enviado" : "OTP de registro enviado"
        }, { status: 200 })
    }),

    http.post("/api/auth/verify-otp", async ({ request }) => {
        await delay(1500)
        const { email, code } = await request.json() as { email: string; code: string }

        if (code !== "123456") {
            return HttpResponse.json({ message: "Código inválido" }, { status: 401 })
        }

        const existingUsers = ["andres@ceti.team"]
        const isNewUser = !existingUsers.includes(email)

        return HttpResponse.json({
            isNewUser,
            workspaceNanoId: isNewUser ? null : "f6as5a1",
        }, { status: 200 })
    }),

    http.get("/api/auth/me", () => {
        return HttpResponse.json({
            id: "usr_k7x9m2",
            name: "Andrés Felipe Carvajal",
            email: "andres@ceti.team",
            role: "teacher",
            workspaces: [
                { nanoId: "f6as5a1", name: "Espacio de Andrés", type: "personal", paletteId: "sage", iconId: "emoji-rocket" },
                { nanoId: "x9m2k1", name: "Colegio San José", type: "institutional", paletteId: "navy", iconId: "building" },
            ],
            lastActiveWorkspace: "f6as5a1",
        })
    }),
    http.post("/api/auth/logout", () => {
        return new HttpResponse(null, { status: 204 })
    }),
]