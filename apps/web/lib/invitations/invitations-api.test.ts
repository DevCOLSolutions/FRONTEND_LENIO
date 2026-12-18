import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: client }))

import { invitationsApi } from "./invitations-api"

beforeEach(() => vi.clearAllMocks())

describe("invitationsApi", () => {
    it("consulta la vista previa con el token codificado", async () => {
        client.get.mockResolvedValue({ token: "a/b" })

        await invitationsApi.preview("a/b")

        expect(client.get).toHaveBeenCalledWith("/workspaces/invitations/a%2Fb/preview")
    })

    it("acepta sin vincular el correo cuando la sesión ya usa el correo invitado", async () => {
        client.post.mockResolvedValue({ publicId: "ws1", name: "Colegio" })

        const workspace = await invitationsApi.accept("tok", false)

        expect(client.post).toHaveBeenCalledWith("/workspaces/invitations/tok/accept", undefined, { params: { linkEmail: false } })
        expect(workspace.nanoId).toBe("ws1")
    })

    it("acepta vinculando el correo invitado a la cuenta", async () => {
        client.post.mockResolvedValue({ publicId: "ws1", name: "Colegio" })

        await invitationsApi.accept("tok", true)

        expect(client.post).toHaveBeenCalledWith("/workspaces/invitations/tok/accept", undefined, { params: { linkEmail: true } })
    })
})
