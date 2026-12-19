import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ApiError } from "@/lib/api/errors"
import { Workspace } from "@/types/workspace"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useRouter } from "next/navigation"
import { sileo } from "sileo"

export type EducationalLevel = "K12" | "HigherEducation" | "TechnicalBootcamp" | "Other"

export interface CreateWorkspacePayload {
    type: "Institutional" | "Personal"
    name: string
    institutionName?: string
    country: string
    timezone: string
    slug?: string
    institutionType?: string
    educationalLevel?: EducationalLevel
    website?: string
    contactEmail?: string
    description?: string
    currency?: string
    language?: string
    /** Color y ícono del espacio; si no se mandan, el servidor deja el color por defecto. */
    paletteId?: string
    iconId?: string
}

export function parseWorkspaceError(err: unknown): { title: string; message: string } {
    if (err instanceof ApiError || (err && typeof err === "object" && "status" in err)) {
        const apiErr = err as ApiError
        const code = (apiErr.code || (apiErr.data as any)?.code || (apiErr.data as any)?.type || "").toString()
        const detail = apiErr.detail || (apiErr.data as any)?.detail || (apiErr.data as any)?.message || ""

        if (apiErr.status === 409) {
            if (code.includes("InstitutionalTrialLimitExceeded") || detail.includes("InstitutionalTrialLimitExceeded")) {
                return {
                    title: "Límite de prueba alcanzado",
                    message: "Ya tienes un espacio institucional en período de prueba activo.",
                }
            }
            if (code.includes("DuplicateSlug") || detail.includes("DuplicateSlug")) {
                return {
                    title: "Enlace no disponible",
                    message: "El enlace personalizado (slug) ya está registrado. Por favor intenta con otro.",
                }
            }
            return {
                title: "Conflicto al crear espacio",
                message: detail || "No fue posible crear el espacio debido a un conflicto con los datos actuales.",
            }
        }

        if (apiErr.status === 400) {
            if (apiErr.validationErrors) {
                const keys = Object.keys(apiErr.validationErrors)
                const firstKey = keys[0]
                const msg = firstKey ? apiErr.validationErrors[firstKey]?.[0] : undefined
                if (msg) {
                    return {
                        title: "Datos incompletos o incorrectos",
                        message: msg,
                    }
                }
            }
            return {
                title: "Solicitud inválida",
                message: detail || "Por favor verifica los campos obligatorios (nombre, institución, país y zona horaria).",
            }
        }

        if (apiErr.status === 403 && (code.includes("PersonalWorkspaceLimitReached") || detail.includes("PersonalWorkspaceLimitReached"))) {
            return {
                title: "Límite de espacios personales",
                message: "Has alcanzado el límite de espacios personales de tu plan. Mejora tu plan para crear más.",
            }
        }

        if (apiErr.status === 401) {
            return {
                title: "Sesión no válida",
                message: "Tu sesión ha expirado o no es válida. Por favor inicia sesión nuevamente.",
            }
        }

        return {
            title: "Error al crear espacio",
            message: detail || apiErr.message || "Ocurrió un error al procesar la creación del espacio.",
        }
    }

    const genericMsg = err instanceof Error ? err.message : "Error inesperado al crear el espacio."
    return {
        title: "Error al crear espacio",
        message: genericMsg,
    }
}

/**
 * Deja un espacio recién creado como el activo: lo guarda en el estado global, lo recuerda en el servidor,
 * avisa a quien lo creó y lo abre. Se usa solo al crear con `redirect: false`, cuando es la persona quien decide cuándo entrar.
 */
export function useEnterWorkspace() {
    const router = useRouter()
    const queryClient = useQueryClient()
    const setActive = useWorkspaceStore((s) => s.setActive)
    const setAll = useWorkspaceStore((s) => s.setAll)
    const all = useWorkspaceStore((s) => s.all)

    return async (newWs: Workspace) => {
        // 1. Actualizar el estado global de workspaces
        setActive(newWs)
        const exists = all.some((w) => (w.nanoId && w.nanoId === newWs.nanoId) || (w.publicId && w.publicId === newWs.publicId))
        if (!exists) {
            setAll([...all, newWs])
        }

        // 2. Persistir lastActiveWorkspace en backend si aplica
        const identifier = newWs.nanoId || newWs.publicId
        if (identifier) {
            apiClient.post("/auth/active-workspace", { nanoId: identifier }).catch(() => {})
        }

        // 3. Invalidar queries de workspaces para sincronizar
        queryClient.invalidateQueries({ queryKey: ["workspaces"] })
        queryClient.invalidateQueries({ queryKey: ["workspace", identifier] })

        // 4. Notificar al usuario
        sileo.success({
            title: newWs.type?.toLowerCase() === "institutional" ? "Espacio institucional creado" : "Espacio creado",
            description: `Tu espacio "${newWs.name}" ha sido creado con éxito.`,
        })

        // 5. Redireccionar al nuevo workspace
        router.push(`/w/${identifier}`)
    }
}

/** Crea un espacio de trabajo. Por defecto, al terminar entra a él; con `redirect: false` solo lo crea y quien llama decide cuándo entrar. */
export function useCreateWorkspace({ redirect = true }: { redirect?: boolean } = {}) {
    const queryClient = useQueryClient()
    const enterWorkspace = useEnterWorkspace()

    return useMutation({
        mutationFn: async (payload: CreateWorkspacePayload) => {
            const raw = await apiClient.post<any>("/workspaces", payload)
            const rawWs = ("workspace" in raw ? raw.workspace : raw) as any

            const createdWs: Workspace = {
                ...rawWs,
                nanoId: rawWs.nanoId || rawWs.publicId || rawWs.slug || "",
                publicId: rawWs.publicId || rawWs.nanoId || rawWs.slug || "",
                paletteId: rawWs.paletteId || "default",
                iconId: rawWs.iconId || "default",
            }
            return createdWs
        },
        onSuccess: async (newWs) => {
            if (redirect) await enterWorkspace(newWs)
            else queryClient.invalidateQueries({ queryKey: ["workspaces"] })
        },
        onError: (err) => {
            // Con `redirect: false` el asistente muestra el error dentro, así que no se repite en un aviso.
            if (!redirect) return
            const { title, message } = parseWorkspaceError(err)
            sileo.error({
                title,
                description: message,
            })
        },
    })
}
