import { delay, http, HttpResponse } from "msw"

let currentLastActiveWorkspace = "DUTlRVSkJX3QNYZZqWi4C"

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
        await delay(500)
        const { email, code } = await request.json() as { email: string; code: string }

        if (code !== "123456") {
            return HttpResponse.json({ message: "Código inválido" }, { status: 401 })
        }

        const existingUsers = ["andres@ceti.team"]
        const isExisting = existingUsers.includes(email)

        return HttpResponse.json({
            accessToken: "mock_jwt_access_token_12345",
            refreshToken: "mock_refresh_token_67890",
            expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            publicId: isExisting ? "usr_k7x9m2" : `usr_${Date.now()}`,
            email,
            firstName: isExisting ? "Andrés" : "",
            lastName: isExisting ? "Carvajal" : "",
            isOnboarded: isExisting,
            primaryWorkspaceId: isExisting ? currentLastActiveWorkspace : null,
        }, { status: 200 })
    }),

    http.post("/api/auth/login-password", async ({ request }) => {
        await delay(500)
        const { email } = await request.json() as { email: string }

        const existingUsers = ["andres@ceti.team"]
        const isExisting = existingUsers.includes(email)

        return HttpResponse.json({
            accessToken: "mock_jwt_access_token_12345",
            refreshToken: "mock_refresh_token_67890",
            expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            publicId: isExisting ? "usr_k7x9m2" : `usr_${Date.now()}`,
            email,
            firstName: isExisting ? "Andrés" : "",
            lastName: isExisting ? "Carvajal" : "",
            isOnboarded: isExisting,
            primaryWorkspaceId: isExisting ? currentLastActiveWorkspace : null,
        }, { status: 200 })
    }),

    http.get("/api/auth/me", () => {
        return HttpResponse.json({
            id: "usr_k7x9m2",
            publicId: "usr_k7x9m2",
            name: "Andrés Felipe Carvajal",
            firstName: "Andrés",
            lastName: "Carvajal",
            email: "andres@ceti.team",
            role: "teacher",
            isOnboarded: true,
            workspaces: [
                { nanoId: "DUTlRVSkJX3QNYZZqWi4C", publicId: "DUTlRVSkJX3QNYZZqWi4C", name: "Espacio de Andrés", type: "personal", paletteId: "sage", iconId: "emoji-rocket" },
                { nanoId: "x9m2k1", publicId: "x9m2k1", name: "Colegio San José", type: "institutional", paletteId: "navy", iconId: "building" },
            ],
            lastActiveWorkspace: currentLastActiveWorkspace,
        })
    }),

    http.post("/api/auth/active-workspace", async ({ request }) => {
        const { nanoId } = await request.json() as { nanoId: string }
        currentLastActiveWorkspace = nanoId
        return HttpResponse.json({ success: true, lastActiveWorkspace: currentLastActiveWorkspace })
    }),

    http.post("/api/auth/logout", () => {
        return new HttpResponse(null, { status: 204 })
    }),
]