import { BadgeCheck, Clock, LayoutGrid, ShieldCheck, Sparkles, Trash2, TriangleAlert, type LucideIcon } from "lucide-react"

export type WorkspaceSettingsGroupId = "space" | "ai" | "quality" | "soon" | "privacy" | "trash" | "irreversible"

export interface WorkspaceSettingsGroup {
    id: WorkspaceSettingsGroupId
    label: string
    description: string
    icon: LucideIcon
}

/** Cada grupo es una opción del menú de ajustes del espacio; dentro lleva todo su contenido. */
export const WORKSPACE_SETTINGS_GROUPS: WorkspaceSettingsGroup[] = [
    { id: "space", label: "Espacio", description: "Identidad, miembros, inicio, preferencias académicas y recursos de este espacio.", icon: LayoutGrid },
    { id: "ai", label: "IA de Lenio y agentes", description: "Agentes, contexto y skills que la IA usa en este espacio.", icon: Sparkles },
    { id: "quality", label: "Lenio Quality", description: "Organiza los procesos de calidad de tu institución y conserva el historial de cada cambio.", icon: BadgeCheck },
    { id: "soon", label: "Próximamente", description: "Lo que viene en camino para este espacio.", icon: Clock },
    { id: "privacy", label: "Privacidad", description: "Cómo se usan los datos de este espacio.", icon: ShieldCheck },
    { id: "trash", label: "Papelera", description: "Lo que eliminas se conserva unos días antes de borrarse para siempre. Cada elemento muestra cuánto tiempo le queda.", icon: Trash2 },
    { id: "irreversible", label: "Decisiones irreversibles", description: "Exportar, revisar la actividad, archivar o eliminar el espacio.", icon: TriangleAlert },
]

export const groupHref = (workspaceId: string, id: WorkspaceSettingsGroupId) =>
    id === "space" ? `/w/${workspaceId}/settings` : `/w/${workspaceId}/settings/${id}`

/** Rutas anteriores que se redirigen al grupo donde ahora viven. */
export const LEGACY_SECTION_TO_GROUP: Record<string, WorkspaceSettingsGroupId> = {
    general: "space",
    profile: "space",
    appearance: "space",
    academic: "space",
    documents: "space",
    "class-calendar": "space",
    agenda: "space",
    classes: "space",
    repository: "space",
    ai: "ai",
    agents: "ai",
    notifications: "soon",
    integrations: "soon",
    privacy: "privacy",
    import_export: "irreversible",
    activity: "irreversible",
    danger: "irreversible",
}
