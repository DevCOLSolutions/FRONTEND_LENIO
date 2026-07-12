import { Clase } from "@/types/classes"
import { ClassSection } from "./class-detail-sidebar"
import ClassDetailAnuncios from "./announcement/class-detail-anuncios";
import ClassDetailRepository from "./files/class-detail-repository";
import ClassStudentsContainer from "./students/class-students-container";
import ClassHomeworksContainer from "./homeworks/class-homework-container";
import AttendanceContainer from "./attendance/attendance-container";

// ── Sección placeholders ──────────────────────────────────────────────────────
function SectionPlaceholder({ title, description }: { title: string; description: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-2">
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground max-w-xs">{description}</p>
        </div>
    )
}

// ── Vistas de cada sección ────────────────────────────────────────────────────
function Anuncios({ clase }: { clase: Clase }) {
    return <ClassDetailAnuncios clase={clase} />
}

function Archivos({ clase }: { clase: Clase }) {
    return <ClassDetailRepository clase={clase} />
}

function Estudiantes({ clase }: { clase: Clase }) {
    return <ClassStudentsContainer clase={clase} />
}

function Planeacion() {
    return <SectionPlaceholder title="Planeación" description="Planifica tus unidades, semanas y objetivos de aprendizaje." />
}

function Tareas({ clase }: { clase: Clase }) {
    return <ClassHomeworksContainer clase={clase} />
}

function Valoraciones() {
    return <SectionPlaceholder title="Valoraciones" description="Configura rúbricas y criterios de evaluación para las actividades." />
}

function Asistencia({ clase }: { clase: Clase }) {
    return <AttendanceContainer clase={clase} />
}

function Calificaciones() {
    return <SectionPlaceholder title="Calificaciones" description="Visualiza y exporta el boletín de notas de tus estudiantes." />
}

function Informes() {
    return <SectionPlaceholder title="Informes" description="Genera reportes de rendimiento, asistencia y progreso del grupo." />
}

function Configuracion({ clase }: { clase: Clase }) {
    return <SectionPlaceholder title="Configuración" description={`Administra los ajustes generales de la clase ${clase.nombre}.`} />
}

// ── Mapa de secciones ─────────────────────────────────────────────────────────
const SECTION_MAP: Record<ClassSection, (clase: Clase) => React.ReactNode> = {
    anuncios: (c) => <Anuncios clase={c} />,
    archivos: (c) => <Archivos clase={c} />,
    estudiantes: (c) => <Estudiantes clase={c} />,
    planeacion: () => <Planeacion />,
    tareas: (c) => <Tareas clase={c} />,
    valoraciones: () => <Valoraciones />,
    asistencia: (c) => <Asistencia clase={c} />,
    calificaciones: () => <Calificaciones />,
    informes: () => <Informes />,
    configuracion: (c) => <Configuracion clase={c} />,
}

// ── Export ────────────────────────────────────────────────────────────────────
interface ClassSectionContentProps {
    clase: Clase
    section: ClassSection
}

export default function ClassSectionContent({ clase, section }: ClassSectionContentProps) {
    const render = SECTION_MAP[section]
    return <div className="flex-1 min-w-0 h-full">{render(clase)}</div>
}
