import {
    Bot, Brain, Briefcase, Building2, CalendarDays, ClipboardList, Code, Compass, FlaskConical, Globe, GraduationCap, Infinity as InfinityIcon, Laptop, Layers, LayoutDashboard,
    Leaf, Library, Lightbulb, Mountain, Orbit, Palette, PenTool, School, Sparkles, Star, Target, Users, BookOpen,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

/**
 * Íconos disponibles para identificar un espacio de trabajo, agrupados por tema (los 4 más relevantes de cada uno).
 * Se guardan con un id estable (`lucide-briefcase`); el backend valida contra esta misma lista.
 */
export interface WorkspaceIconItem {
    id: string
    label: string
    icon: LucideIcon
}

export interface WorkspaceIconCategory {
    id: string
    label: string
    items: WorkspaceIconItem[]
}

const item = (id: string, label: string, icon: LucideIcon): WorkspaceIconItem => ({ id: `lucide-${id}`, label, icon })

export const WORKSPACE_ICON_CATEGORIES: WorkspaceIconCategory[] = [
    { id: "organizacion", label: "Espacios y organización", items: [item("briefcase", "Trabajo", Briefcase), item("building-2", "Institución", Building2), item("school", "Escuela", School), item("users", "Comunidad", Users)] },
    { id: "educacion", label: "Educación", items: [item("graduation-cap", "Académico", GraduationCap), item("book-open", "Lectura", BookOpen), item("library", "Biblioteca", Library), item("flask-conical", "Ciencia", FlaskConical)] },
    { id: "productividad", label: "Trabajo y productividad", items: [item("clipboard-list", "Gestión", ClipboardList), item("calendar-days", "Agenda", CalendarDays), item("layout-dashboard", "Tablero", LayoutDashboard), item("target", "Objetivos", Target)] },
    { id: "creatividad", label: "Creatividad y diseño", items: [item("palette", "Diseño", Palette), item("lightbulb", "Ideas", Lightbulb), item("sparkles", "Inspiración", Sparkles), item("pen-tool", "Dibujo", PenTool)] },
    { id: "tecnologia", label: "Tecnología e innovación", items: [item("laptop", "Computación", Laptop), item("brain", "Inteligencia", Brain), item("bot", "Automatización", Bot), item("code", "Desarrollo", Code)] },
    { id: "naturaleza", label: "Naturaleza y conceptos", items: [item("globe", "Global", Globe), item("leaf", "Naturaleza", Leaf), item("mountain", "Montaña", Mountain), item("compass", "Dirección", Compass)] },
    { id: "abstractos", label: "Símbolos abstractos", items: [item("star", "Destacado", Star), item("layers", "Estructura", Layers), item("orbit", "Universo", Orbit), item("infinity", "Continuidad", InfinityIcon)] },
]

export const WORKSPACE_ICON_BY_ID: ReadonlyMap<string, WorkspaceIconItem> = new Map(
    WORKSPACE_ICON_CATEGORIES.flatMap((c) => c.items.map((i) => [i.id, i] as const))
)

export const DEFAULT_WORKSPACE_ICON_ID = "lucide-briefcase"
export const DEFAULT_INSTITUTIONAL_ICON_ID = "lucide-school"

/** Valor que el servidor guarda cuando un espacio se creó sin elegir ícono; no es un ícono del catálogo. */
export const WORKSPACE_ICON_UNSET_ID = "default"

/**
 * Ícono que se muestra y se reenvía al guardar. Un espacio sin ícono llega con `"default"` y el servidor
 * rechaza ese valor al guardar (`Icon.Invalid`), así que se sustituye por el ícono por defecto.
 */
export function resolveWorkspaceIconId(iconId: string | null | undefined): string {
    return !iconId || iconId === WORKSPACE_ICON_UNSET_ID ? DEFAULT_WORKSPACE_ICON_ID : iconId
}
