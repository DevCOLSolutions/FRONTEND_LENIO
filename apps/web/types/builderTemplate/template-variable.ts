export type TemplateVariableFuente =
    | "institucion"
    | "docente"
    | "curso"
    | "periodo"
    | "fecha"
    | "estudiante"
    | "documento"
    | "director"
    | "anio"
    | "nit"
    | "dane"

export interface TemplateVariable {
    key: string // usado como {{key}} dentro de value/props de texto
    label: string // ej: "Nombre del rector"
    fuente: TemplateVariableFuente
}