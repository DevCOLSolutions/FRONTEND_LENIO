import { create } from "zustand"

/**
 * Cuando el servidor pide confirmar la identidad, el cliente HTTP espera aquí
 * a que la persona escriba su código para repetir la acción.
 */
type IdentityConfirmationState = {
    open: boolean
    ask: () => Promise<boolean>
    finish: (confirmed: boolean) => void
}

let waiting: ((confirmed: boolean) => void)[] = []

export const useIdentityConfirmationStore = create<IdentityConfirmationState>((set) => ({
    open: false,
    ask: () =>
        new Promise<boolean>((resolve) => {
            waiting.push(resolve)
            set({ open: true })
        }),
    finish: (confirmed) => {
        const resolvers = waiting
        waiting = []
        set({ open: false })
        resolvers.forEach((resolve) => resolve(confirmed))
    },
}))
