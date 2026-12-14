import React from 'react'
import {
    Settings,
    UserCheck,
    GraduationCap,
    Calendar,
    Bell,
    Bot,
    Sparkles,
    FolderKanban,
    BookOpen,
    Palette,
    Plug,
    Download,
    ShieldCheck,
    History,
    AlertTriangle,
    FileText,
    Building2,
    Users,
    Layers,
    School,
    Award,
    Clock,
} from 'lucide-react'

export type SettingsTabId =
    | "general"
    | "profile"
    | "academic"
    | "documents"
    | "class-calendar"
    | "agenda"
    | "notifications"
    | "ai"
    | "agents"
    | "repository"
    | "classes"
    | "appearance"
    | "integrations"
    | "import_export"
    | "privacy"
    | "activity"
    | "danger"
    // Institutional tabs
    | "students"
    | "grades"
    | "workload"
    | "schedule"
    | "grading-scale"
    | "members"
    | "teams"
    | "seats"
    | "institution"

export interface TabConfig {
    id: SettingsTabId
    label: string
    icon: React.ElementType
    category: "general" | "academic" | "ai" | "preferences" | "system" | "institutional"
    description: string
    institutionalOnly?: boolean
}

export const SETTINGS_TABS: TabConfig[] = [
    // General & Perfil
    { id: "general", label: "General", icon: Settings, category: "general", description: "Identidad básica y estado del espacio" },
    { id: "profile", label: "Perfil docente", icon: UserCheck, category: "general", description: "Contexto profesional e información docente" },
    { id: "appearance", label: "Apariencia", icon: Palette, category: "general", description: "Color, ícono y portada del espacio" },

    // Gestión Institucional (Solo Workspaces Institucionales)
    { id: "students", label: "Estudiantes & Matrícula", icon: UserCheck, category: "institutional", description: "Directorio de alumnos y asignación de grupo", institutionalOnly: true },
    { id: "grades", label: "Grados y Cursos (Grupos)", icon: School, category: "institutional", description: "Jerarquía de niveles, salones y creación en lote", institutionalOnly: true },
    { id: "workload", label: "Carga Académica", icon: GraduationCap, category: "institutional", description: "Asignación de horas docentes por curso", institutionalOnly: true },
    { id: "schedule", label: "Horario Escolar", icon: Clock, category: "institutional", description: "Jornadas, bloques y descansos semanales", institutionalOnly: true },
    { id: "grading-scale", label: "Escala de Valoración", icon: Award, category: "institutional", description: "Rangos evaluativos Decreto 1290 / MEN", institutionalOnly: true },
    { id: "members", label: "Miembros y Roles", icon: Users, category: "institutional", description: "Usuarios del workspace y sus Teams asignados", institutionalOnly: true },
    { id: "teams", label: "Equipos", icon: Layers, category: "institutional", description: "Comités, departamentos y grupos docentes", institutionalOnly: true },
    { id: "seats", label: "Plazas y Capacidad", icon: Building2, category: "institutional", description: "Cupos docentes y estado de suscripción", institutionalOnly: true },
    { id: "institution", label: "Información Institucional", icon: Building2, category: "institutional", description: "Ficha oficial, rectoría y sedes", institutionalOnly: true },

    // Académico & Clases
    { id: "academic", label: "Preferencias académicas", icon: GraduationCap, category: "academic", description: "Sistema educativo, calificaciones y periodos" },
    { id: "documents", label: "Documentos", icon: FileText, category: "academic", description: "Numeración documental, versionado, identificación y trazabilidad QR" },
    { id: "class-calendar", label: "Calendario de clases", icon: Calendar, category: "academic", description: "Tipo de horario de las clases y días sin clase" },
    { id: "agenda", label: "Agenda", icon: Calendar, category: "academic", description: "Horarios, vista predeterminada y calendarios" },
    { id: "classes", label: "Clases", icon: BookOpen, category: "academic", description: "Configuración predeterminada y evaluaciones" },
    { id: "repository", label: "Repositorio", icon: FolderKanban, category: "academic", description: "Organización de recursos y archivos" },

    // IA & Agentes
    { id: "ai", label: "IA & Contexto", icon: Bot, category: "ai", description: "Modelo, estilo de respuesta y prioridades" },
    { id: "agents", label: "Agentes", icon: Sparkles, category: "ai", description: "Mis asistentes virtuales y permisos" },

    // Preferencias & Integraciones
    { id: "notifications", label: "Notificaciones", icon: Bell, category: "preferences", description: "Alertas internas, resúmenes e emails" },
    { id: "integrations", label: "Integraciones", icon: Plug, category: "preferences", description: "Calendarios y almacenamiento externo" },
    { id: "privacy", label: "Privacidad", icon: ShieldCheck, category: "preferences", description: "Uso de datos e información de IA" },

    // Sistema & Datos
    { id: "import_export", label: "Importar / Exportar", icon: Download, category: "system", description: "Respaldar e importar información" },
    { id: "activity", label: "Actividad", icon: History, category: "system", description: "Historial de acciones del workspace" },
    { id: "danger", label: "Zona peligrosa", icon: AlertTriangle, category: "system", description: "Archivar o eliminar el workspace" },
]
