import type { ElementType } from "react"
import {
    Building2,
    Users,
    Layers,
    Library,
    School,
    Award,
    BookOpen,
    GraduationCap,
    Clock,
    UserCheck,
    FileText,
    FlagTriangleRight,
} from "lucide-react"

export type AcademicSidebarGroupId = "institution" | "academic_year"

export type AcademicSidebarItemId =
    | "institution"
    | "members"
    | "teams"
    | "grades_levels"
    | "areas"
    | "academic_years"
    | "grading_scale"
    | "subjects"
    | "courses_groups"
    | "enrollments"
    | "workload"
    | "schedule"
    | "report_cards"
    | "year_closing"
    | "students"
    | "seats"

export interface AcademicSidebarItemConfig {
    id: AcademicSidebarItemId
    labelKey: string
    defaultLabel: string
    href: (nanoId: string) => string
    icon: ElementType
    /**
     * Rutas adicionales o alternativas que coinciden con este item
     */
    matchPaths?: (nanoId: string) => string[]
    /**
     * Si está activo, renderiza un indicador discreto de configuración pendiente
     */
    pending?: boolean
    /** Solo lo ve quien organiza lo académico. */
    academicsOnly?: boolean
}

export interface AcademicSidebarGroupConfig {
    id: AcademicSidebarGroupId
    titleKey: string
    defaultTitle: string
    descriptionKey: string
    defaultDescription: string
    items: AcademicSidebarItemConfig[]
}

/**
 * Array de configuración único y tipado del menú lateral.
 * Agrupado por frecuencia de cambio:
 * 1) INSTITUCIÓN · Se configura una vez
 * 2) AÑO ESCOLAR · Se rehace cada año
 */
export const ACADEMIC_SIDEBAR_CONFIG: AcademicSidebarGroupConfig[] = [
    {
        id: "institution",
        titleKey: "groups.institution.title",
        defaultTitle: "Institución",
        descriptionKey: "groups.institution.description",
        defaultDescription: "Se configura una vez",
        items: [
            {
                id: "institution",
                labelKey: "items.institution",
                defaultLabel: "Datos institucionales",
                href: (nanoId) => `/w/${nanoId}/academic/institution`,
                icon: Building2,
            },
            {
                id: "members",
                labelKey: "items.members",
                defaultLabel: "Miembros y roles",
                href: (nanoId) => `/w/${nanoId}/academic/members`,
                icon: Users,
            },
            {
                id: "students",
                labelKey: "items.students",
                defaultLabel: "Estudiantes",
                href: (nanoId) => `/w/${nanoId}/academic/students`,
                icon: Users,
            },
            {
                id: "grades_levels",
                labelKey: "items.gradesLevels",
                defaultLabel: "Niveles y grados escolares",
                href: (nanoId) => `/w/${nanoId}/academic/grades`,
                icon: School,
            },
            {
                id: "areas",
                labelKey: "items.areas",
                defaultLabel: "Áreas académicas",
                href: (nanoId) => `/w/${nanoId}/academic/areas`,
                icon: Library,
            },
            {
                id: "teams",
                labelKey: "items.teams",
                defaultLabel: "Equipos",
                href: (nanoId) => `/w/${nanoId}/academic/teams`,
                icon: Layers,
            },
        ],
    },
    {
        id: "academic_year",
        titleKey: "groups.academicYear.title",
        defaultTitle: "Operación Académica",
        descriptionKey: "groups.academicYear.description",
        defaultDescription: "Filtrado por el año lectivo en consulta",
        items: [
            {
                id: "subjects",
                labelKey: "items.annualSubjects",
                defaultLabel: "Asignaturas",
                href: (nanoId) => `/w/${nanoId}/academic/subjects`,
                icon: BookOpen,
            },
            {
                id: "courses_groups",
                labelKey: "items.coursesGroups",
                defaultLabel: "Cursos",
                href: (nanoId) => `/w/${nanoId}/academic/courses`,
                matchPaths: (nanoId) => [
                    `/w/${nanoId}/academic/courses`,
                    `/w/${nanoId}/academic/grades/course`,
                ],
                icon: GraduationCap,
            },
            {
                id: "enrollments",
                labelKey: "items.enrollments",
                defaultLabel: "Matrículas y asignación",
                href: (nanoId) => `/w/${nanoId}/academic/enrollments`,
                icon: UserCheck,
            },
            {
                id: "workload",
                labelKey: "items.workload",
                defaultLabel: "Asignación académica",
                href: (nanoId) => `/w/${nanoId}/academic/workload`,
                icon: GraduationCap,
            },
            {
                id: "schedule",
                labelKey: "items.schedule",
                defaultLabel: "Horario escolar",
                href: (nanoId) => `/w/${nanoId}/academic/schedule`,
                icon: Clock,
            },
            {
                id: "report_cards",
                labelKey: "items.reportCards",
                defaultLabel: "Boletines",
                href: (nanoId) => `/w/${nanoId}/academic/report-cards`,
                icon: FileText,
                academicsOnly: true,
            },
            {
                id: "year_closing",
                labelKey: "items.yearClosing",
                defaultLabel: "Cierre de año",
                href: (nanoId) => `/w/${nanoId}/academic/year-closing`,
                icon: FlagTriangleRight,
                academicsOnly: true,
            },
            {
                id: "grading_scale",
                labelKey: "items.gradingScale",
                defaultLabel: "Escala de valoración",
                href: (nanoId) => `/w/${nanoId}/academic/grading-scale`,
                icon: Award,
            },
            {
                id: "seats",
                labelKey: "items.seats",
                defaultLabel: "Plazas y capacidad",
                href: (nanoId) => `/w/${nanoId}/academic/seats`,
                icon: Building2,
            },
        ],
    },
]
