import { ClipboardList, FileText, GraduationCap, ListChecks, NotebookPen, type LucideIcon } from "lucide-react"
import type { TemplateKind } from "@/types/builderTemplate/template"

/** Grupos del panel de Bloques. */
export type BlockGroupId = "estructura" | "texto" | "preguntas" | "captura" | "datos" | "multimedia" | "boletin"

export interface TemplateKindDefinition {
    value: TemplateKind
    label: string
    /** Plural, cuando no basta con sumar «s» o «es». */
    plural?: string
    /** Género gramatical de la etiqueta, para textos como «Nueva guía». */
    feminine?: boolean
    /** Qué es este tipo de documento. */
    description: string
    /** Cuándo conviene usarlo. */
    useWhen: string
    icon: LucideIcon
    /** Colores de la etiqueta, solo con los tokens de Lenio. */
    badgeClass: string
    /** Color del resaltado del selector de tipo cuando el documento es de esta clase. */
    hoverClass: string
    /** Colores de acento de esta clase (bordes, fondos suaves y textos), solo con tokens de Lenio. */
    accent: { border: string; soft: string; solid: string; text: string }
    /** Grupos de bloques que se ofrecen al armar este tipo de documento. */
    blockGroups: BlockGroupId[]
    /** Solo lo crea quien organiza lo académico de un colegio. */
    schoolOnly?: boolean
}

/** Clases de documento que se pueden crear en Lenio Lab. Para sumar una nueva basta agregarla aquí y en `TemplateKind`. */
export const TEMPLATE_KINDS: TemplateKindDefinition[] = [
    { value: "formato", description: "Documento institucional con estructura fija que se diligencia.", useWhen: "Para planes de clase, actas, informes y registros que se repiten.", label: "Formato", icon: FileText, badgeClass: "bg-primary/10 text-primary", hoverClass: "hover:text-primary focus:bg-primary/10 focus:text-primary", accent: { border: "border-primary", soft: "bg-primary/5", solid: "bg-primary", text: "text-primary" }, blockGroups: ["estructura", "texto", "captura", "datos", "multimedia"] },
    { value: "boletin", schoolOnly: true, description: "Informe de notas del periodo, con el diseño del colegio.", useWhen: "Para entregar a las familias. Empieza con una plantilla lista.", label: "Boletín", plural: "Boletines", icon: GraduationCap, badgeClass: "bg-brand-orange/10 text-brand-orange", hoverClass: "hover:text-brand-orange focus:bg-brand-orange/10 focus:text-brand-orange", accent: { border: "border-brand-orange", soft: "bg-brand-orange/5", solid: "bg-brand-orange", text: "text-brand-orange" }, blockGroups: ["boletin", "texto", "estructura", "captura", "datos", "multimedia"] },
    { value: "guia", description: "Material de apoyo que lleva al estudiante paso a paso.", useWhen: "Para laboratorios, lecturas o prácticas con instrucciones.", label: "Guía", feminine: true, icon: NotebookPen, badgeClass: "bg-info-subtle text-info", hoverClass: "hover:text-info focus:bg-info-subtle focus:text-info", accent: { border: "border-info", soft: "bg-info-subtle", solid: "bg-info", text: "text-info" }, blockGroups: ["estructura", "texto", "preguntas", "datos", "multimedia"] },
    { value: "taller", description: "Conjunto de ejercicios y preguntas para practicar un tema.", useWhen: "Para repasar, aplicar o evaluar con respuestas del estudiante.", label: "Taller", icon: ClipboardList, badgeClass: "bg-warning-subtle text-warning-foreground", hoverClass: "hover:text-warning-foreground focus:bg-warning-subtle focus:text-warning-foreground", accent: { border: "border-warning", soft: "bg-warning-subtle", solid: "bg-warning", text: "text-warning-foreground" }, blockGroups: ["estructura", "texto", "preguntas", "captura", "datos", "multimedia"] },
    { value: "tarea", description: "Actividad corta para que el estudiante haga fuera de clase.", useWhen: "Para reforzar lo visto, con instrucciones claras y espacio de respuesta.", label: "Tarea", feminine: true, icon: ListChecks, badgeClass: "bg-success-subtle text-success", hoverClass: "hover:text-success focus:bg-success-subtle focus:text-success", accent: { border: "border-success", soft: "bg-success-subtle", solid: "bg-success", text: "text-success" }, blockGroups: ["estructura", "texto", "preguntas", "captura", "multimedia"] },
]

/** Las que existen en cualquier espacio. */
export const GENERAL_TEMPLATE_KINDS = TEMPLATE_KINDS.filter((k) => !k.schoolOnly)

/** Categoría con la que se guarda cada clase de documento. */
export const CATEGORY_BY_KIND: Record<TemplateKind, "institucional" | "guia_taller"> = {
    formato: "institucional",
    guia: "guia_taller",
    taller: "guia_taller",
    tarea: "guia_taller",
    boletin: "institucional",
}

export const DEFAULT_TEMPLATE_KIND: TemplateKind = "formato"

/** Datos de una clase de documento; los documentos antiguos, sin clase, se tratan como formatos. */
export function templateKindOf(kind?: TemplateKind): TemplateKindDefinition {
    return TEMPLATE_KINDS.find((k) => k.value === kind) ?? TEMPLATE_KINDS[0]!
}
