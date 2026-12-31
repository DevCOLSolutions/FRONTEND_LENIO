import React from "react"
import {
    UserCheck,
    GraduationCap,
    School,
    Award,
    Clock,
    Building2,
    Users,
    Layers,
    Library,
    BookOpen,
    CalendarRange,
    FileText,
    FlagTriangleRight,
} from "lucide-react"

export type AcademicTabId =
    | "courses"
    | "enrollments"
    | "students"
    | "grades"
    | "areas"
    | "subjects"
    | "workload"
    | "schedule"
    | "report-cards"
    | "year-closing"
    | "academic-years"
    | "temporality"
    | "grading-scale"
    | "institution"
    | "members"
    | "teams"
    | "seats"

export type AcademicTabCategory =
    | "pedagogical"
    | "organization"
    | "institutional_config"
    | "people"
    | "institutional"

export interface AcademicTabConfig {
    id: AcademicTabId
    label: string
    icon: React.ElementType
    category: AcademicTabCategory
    description: string
}

export const ACADEMIC_TABS: AcademicTabConfig[] = [
    // 1. Estructura pedagógica
    {
        id: "courses",
        label: "Cursos",
        icon: GraduationCap,
        category: "pedagogical",
        description: "Oferta de cursos escolares por grado para el año lectivo",
    },
    {
        id: "enrollments",
        label: "Matrículas y asignación",
        icon: UserCheck,
        category: "pedagogical",
        description: "Matrícula anual, asignación de cursos y promociones masivas",
    },
    {
        id: "grades",
        label: "Niveles y grados escolares",
        icon: School,
        category: "pedagogical",
        description: "Jerarquía de niveles educativos y grados académicos",
    },
    {
        id: "areas",
        label: "Áreas académicas",
        icon: Library,
        category: "institutional",
        description: "Áreas fundamentales y optativas de la estructura curricular institucional",
    },
    {
        id: "subjects",
        label: "Asignaturas",
        icon: BookOpen,
        category: "pedagogical",
        description: "Plan de estudios anual: qué grados ven qué asignaturas de cada área curricular",
    },

    // 2. Organización académica
    {
        id: "workload",
        label: "Asignación académica",
        icon: GraduationCap,
        category: "organization",
        description: "Qué clases tiene cada docente y cuáles siguen sin docente",
    },
    {
        id: "schedule",
        label: "Horario escolar",
        icon: Clock,
        category: "organization",
        description: "Jornadas, bloques horarios y descansos semanales",
    },

    {
        id: "report-cards",
        label: "Boletines",
        icon: FileText,
        category: "organization",
        description: "Boletines de cada curso por periodo, con el diseño del colegio",
    },
    {
        id: "year-closing",
        label: "Cierre de año",
        icon: FlagTriangleRight,
        category: "organization",
        description: "Definitivas del año de cada curso: qué falta por cerrar y quién perdió qué",
    },

    // 3. Configuración institucional
    {
        id: "academic-years",
        label: "Años escolares",
        icon: CalendarRange,
        category: "institutional_config",
        description: "Ciclos escolares lectivos, vigencia oficial y división de periodos académicos",
    },
    {
        id: "grading-scale",
        label: "Escala de valoración",
        icon: Award,
        category: "institutional_config",
        description: "Rangos evaluativos, desempeños y equivalencias Decreto 1290",
    },

    // 4. Personas (Directorio Institucional)
    {
        id: "students",
        label: "Estudiantes",
        icon: Users,
        category: "institutional",
        description: "Directorio institucional permanente y expedientes de estudiantes",
    },
    {
        id: "members",
        label: "Miembros y roles",
        icon: Users,
        category: "people",
        description: "Docentes, coordinadores y directivos del workspace",
    },

    // 5. Gestión institucional
    {
        id: "institution",
        label: "Datos institucionales",
        icon: Building2,
        category: "institutional",
        description: "Configura la información general del espacio de trabajo institucional",
    },
    {
        id: "teams",
        label: "Equipos",
        icon: Layers,
        category: "institutional",
        description: "Comités, departamentos de área y grupos de trabajo",
    },
    {
        id: "seats",
        label: "Plazas y capacidad",
        icon: Building2,
        category: "institutional",
        description: "Cupos de docentes y estado de la suscripción institucional",
    },
]
