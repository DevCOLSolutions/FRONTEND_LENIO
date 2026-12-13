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
        defaultStyle: { fontSize: 13, bold: true },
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
} as const

// al final de lib/template-node-registry.ts
export type TemplateNodeDefinitionsRegistry = typeof TEMPLATE_NODE_DEFINITIONS