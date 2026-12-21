import { create } from "zustand"

export type AlertTone = "success" | "error" | "denied" | "warning" | "info" | "progress"

export interface AppAlert {
    id: string
    tone: AlertTone
    title: string
    description?: string
    /** Milisegundos en pantalla; 0 la deja hasta que se cierre o se actualice (por ejemplo un progreso). */
    duration: number
    /** 0 a 100, solo para `progress`. */
    progress?: number
    action?: { label: string; onClick: () => void }
    /** Ícono propio de lo que se hizo (por ejemplo la carpeta creada); si falta, el del tipo de aviso. */
    icon?: React.ReactNode
}

type NewAlert = Omit<AppAlert, "id" | "tone" | "duration"> & { duration?: number }

interface AlertState {
    alerts: AppAlert[]
    push: (tone: AlertTone, alert: NewAlert, id?: string) => string
    update: (id: string, patch: Partial<Omit<AppAlert, "id">>) => void
    dismiss: (id: string) => void
}

const DEFAULT_DURATION: Record<AlertTone, number> = { success: 5000, info: 6000, warning: 8000, denied: 8000, error: 8000, progress: 0 }
const MAX_VISIBLE = 4
let counter = 0

export const useAlertStore = create<AlertState>((set) => ({
    alerts: [],
    push: (tone, alert, id) => {
        const key = id ?? `alert-${Date.now()}-${counter++}`
        const next: AppAlert = { ...alert, id: key, tone, duration: alert.duration ?? DEFAULT_DURATION[tone] }
        // Un id repetido reemplaza al aviso anterior en su mismo lugar
        set((s) => {
            const exists = s.alerts.some((a) => a.id === key)
            const list = exists ? s.alerts.map((a) => (a.id === key ? next : a)) : [...s.alerts, next]
            return { alerts: list.slice(-MAX_VISIBLE) }
        })
        return key
    },
    update: (id, patch) => set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
    dismiss: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),
}))

/** Avisos de la app. Todos salen abajo al centro. Reemplazan a los de sileo. */
export const notify = {
    success: (title: string, description?: string, extra?: Partial<NewAlert>) =>
        useAlertStore.getState().push("success", { title, description, ...extra }),
    error: (title: string, description?: string, extra?: Partial<NewAlert>) =>
        useAlertStore.getState().push("error", { title, description, ...extra }),
    /** Sin autorización o sin permiso. */
    denied: (title: string, description?: string, extra?: Partial<NewAlert>) =>
        useAlertStore.getState().push("denied", { title, description, ...extra }),
    warning: (title: string, description?: string, extra?: Partial<NewAlert>) =>
        useAlertStore.getState().push("warning", { title, description, ...extra }),
    info: (title: string, description?: string, extra?: Partial<NewAlert>) => useAlertStore.getState().push("info", { title, description, ...extra }),
    /** Aviso que se actualiza solo: crea con un `id` y luego `notify.update(id, { progress })`. */
    progress: (id: string, title: string, description?: string, progress = 0) =>
        useAlertStore.getState().push("progress", { title, description, progress }, id),
    update: (id: string, patch: Partial<Omit<AppAlert, "id">>) => useAlertStore.getState().update(id, patch),
    dismiss: (id: string) => useAlertStore.getState().dismiss(id),
}
