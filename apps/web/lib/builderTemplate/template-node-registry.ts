// lib/builderTemplate/template-node-registry.ts
import {
    LayoutGrid,
    Type,
    Heading,
    Heading2,
    Minus,
    Space,
    FileText,
    Image as ImageIcon,
    QrCode,
    TextCursorInput,
    AlignLeft,
    CheckSquare,
    CalendarDays,
    PenTool,
    Table as TableIcon,
    Hash,
    ListChecks,
    ToggleLeft,
    Brackets,
    Rows3,
    Info,
    GraduationCap,
} from "lucide-react"
import { TemplateNodeDefinitions } from "@/types/builderTemplate/template-node-definition"

export const TEMPLATE_NODE_DEFINITIONS: TemplateNodeDefinitions = {
    section: {
        type: "section",
        displayName: "Sección",
        icon: LayoutGrid,
        canHaveChildren: true,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 3
        },
        defaultStyle: {},
        defaultProps: {},
    },
    spacer: {
        type: "spacer",
        displayName: "Espaciador",
        icon: Space,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 1
        },
        defaultStyle: {},
        defaultProps: { height: 10 },
    },
    divider: {
        type: "divider",
        displayName: "Divisor",
        icon: Minus,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 1
        },
        defaultStyle: {},
        defaultProps: {},
    },
    pageBreak: {
        type: "pageBreak",
        displayName: "Salto de página",
        icon: FileText,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 1
        },
        defaultStyle: {},
        defaultProps: {},
    },
    title: {
        type: "title",
        displayName: "Título",
        icon: Heading,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 2
        },
        defaultStyle: { fontSize: 20, bold: true },
        defaultProps: { value: "", level: 1 },
    },
    subtitle: {
        type: "subtitle",
        displayName: "Subtítulo",
        icon: Heading2,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 2
        },
        defaultStyle: { fontSize: 16, bold: false },
        defaultProps: { value: "", level: 2 },
    },
    text: {
        type: "text",
        displayName: "Texto",
        icon: Type,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 2
        },
        defaultStyle: { fontSize: 12 },
        defaultProps: { value: "" },
    },
    image: {
        type: "image",
        displayName: "Imagen",
        icon: ImageIcon,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 3,
            rowSpan: 6
        },
        defaultStyle: {},
        defaultProps: { fuente: "upload", src: "", ajuste: "contain" },
    },
    qr: {
        type: "qr",
        displayName: "Código QR",
        icon: QrCode,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 3,
            rowSpan: 5
        },
        defaultStyle: {},
        defaultProps: { value: "", size: 120, nivelCorreccion: "M" },
    },
    input: {
        type: "input",
        displayName: "Campo de texto",
        icon: TextCursorInput,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 6,
            rowSpan: 4
        },
        defaultStyle: {},
        defaultProps: { label: "" },
    },
    textarea: {
        type: "textarea",
        displayName: "Área de texto",
        icon: AlignLeft,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 4
        },
        defaultStyle: {},
        defaultProps: { label: "", rows: 3 },
    },
    checkbox: {
        type: "checkbox",
        displayName: "Casilla de verificación",
        icon: CheckSquare,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 4,
            rowSpan: 2
        },
        defaultStyle: {},
        defaultProps: { label: "" },
    },
    date: {
        type: "date",
        displayName: "Fecha",
        icon: CalendarDays,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 3,
            rowSpan: 4
        },
        defaultStyle: {},
        defaultProps: { label: "" },
    },
    signature: {
        type: "signature",
        displayName: "Firma",
        icon: PenTool,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 6,
            rowSpan: 5
        },
        defaultStyle: {},
        defaultProps: {
            firmante: {},
            captura: { tipo: "dibujo" },
            mostrarLinea: true,
        },
    },
    table: {
        type: "table",
        displayName: "Tabla",
        icon: TableIcon,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 12,
            rowSpan: 8
        },
        defaultStyle: {},
        defaultProps: {
            columns: [],
            mostrarEncabezado: true,
            filasIniciales: 3,
        },
    },
    codigoNumeracion: {
        type: "codigoNumeracion",
        displayName: "Código / Numeración",
        icon: Hash,
        canHaveChildren: false,
        defaultPlacement: {
            colSpan: 4,
            rowSpan: 2,
        },
        defaultStyle: { bold: true },
        defaultProps: {
            segmentos: [
                { id: "seg-1", type: "fijo", value: "ISN" },
                { id: "seg-2", type: "fijo", value: "EM" },
                { id: "seg-3", type: "contador", value: "" },
            ],
            separador: "-",
            inicio: 1,
            rellenoCeros: 0,
            autoAsignar: true,
            valorManual: "",
        },
    },
    choice: {
        type: "choice",
        displayName: "Selección",
        icon: ListChecks,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 6 },
        defaultStyle: {},
        defaultProps: {
            label: "",
            opciones: [
                { id: "opcion-a", label: "" },
                { id: "opcion-b", label: "" },
            ],
        },
    },
    trueFalse: {
        type: "trueFalse",
        displayName: "Verdadero o falso",
        icon: ToggleLeft,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 3 },
        defaultStyle: {},
        defaultProps: { label: "" },
    },
    cloze: {
        type: "cloze",
        displayName: "Completar espacios",
        icon: Brackets,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 3 },
        defaultStyle: {},
        defaultProps: { texto: "" },
    },
    lines: {
        type: "lines",
        displayName: "Líneas para escribir",
        icon: Rows3,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 6 },
        defaultStyle: {},
        defaultProps: { cantidad: 4, estilo: "rayado" },
    },
    callout: {
        type: "callout",
        displayName: "Nota destacada",
        icon: Info,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 4 },
        defaultStyle: {},
        defaultProps: { variante: "nota", titulo: "", texto: "" },
    },
    notasPeriodo: {
        type: "notasPeriodo",
        displayName: "Notas del periodo",
        icon: GraduationCap,
        canHaveChildren: false,
        defaultPlacement: { colSpan: 12, rowSpan: 10 },
        defaultStyle: { fontSize: 10 },
        defaultProps: {
            contenido: "areas-asignaturas",
            mostrarNota: true,
            mostrarDesempeno: true,
            mostrarDescriptores: true,
            mostrarObservacion: false,
            mostrarDocente: true,
            mostrarFallas: true,
            mostrarPeriodosAnteriores: true,
            mostrarPromedio: true,
            mostrarPuesto: false,
            mostrarEscala: true,
            colorEncabezado: "#e2e8f0",
        },
    },
} as const

// al final de lib/template-node-registry.ts
export type TemplateNodeDefinitionsRegistry = typeof TEMPLATE_NODE_DEFINITIONS