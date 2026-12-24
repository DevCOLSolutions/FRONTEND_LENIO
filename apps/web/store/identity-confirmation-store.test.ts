import { describe, expect, it } from "vitest"
import { useIdentityConfirmationStore } from "./identity-confirmation-store"

describe("confirmación de identidad", () => {
    it("responde a todas las peticiones que esperaban y cierra la ventana", async () => {
        const first = useIdentityConfirmationStore.getState().ask()
        const second = useIdentityConfirmationStore.getState().ask()
        expect(useIdentityConfirmationStore.getState().open).toBe(true)

        useIdentityConfirmationStore.getState().finish(true)

        expect(await Promise.all([first, second])).toEqual([true, true])
        expect(useIdentityConfirmationStore.getState().open).toBe(false)
    })
})
