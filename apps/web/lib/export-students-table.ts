import { Estudiante, getStudentStatusInfo } from "@/types/student"

export function formatDocumentType(docType?: string | number | null): string {
    if (docType === null || docType === undefined || docType === "") return "-"
    const map: Record<string, string> = {
        "0": "CC",
        "1": "TI",
        "2": "RC",
        "3": "CE",
        "4": "Pasaporte",
        "5": "PEP",
        "6": "Otro",
        "cc": "CC",
        "ti": "TI",
        "rc": "RC",
        "ce": "CE",
    }
    return map[String(docType).toLowerCase()] || String(docType)
}

export interface AvailableColumn {
    id: string
    label: string
    shortLabel: string
    category: "identidad" | "academico" | "contacto" | "formato"
    defaultSelected: boolean
    excelWidth: number
}

// Apellidos primero y luego Nombres por convención académica
export const AVAILABLE_COLUMNS: AvailableColumn[] = [
    {
        id: "index",
        label: "N° Consecutivo",
        shortLabel: "N°",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 6,
    },
    {
        id: "apellidos",
        label: "Apellidos del estudiante",
        shortLabel: "Apellidos",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 22,
    },
    {
        id: "nombres",
        label: "Nombres del estudiante",
        shortLabel: "Nombres",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 22,
    },
    {
        id: "codigo",
        label: "Código estudiantil",
        shortLabel: "Código",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 15,
    },
    {
        id: "document",
        label: "Documento de identidad",
        shortLabel: "Documento",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 18,
    },
    {
        id: "email",
        label: "Correo electrónico",
        shortLabel: "Correo",
        category: "contacto",
        defaultSelected: true,
        excelWidth: 28,
    },
    {
        id: "status",
        label: "Estado en la clase",
        shortLabel: "Estado",
        category: "identidad",
        defaultSelected: true,
        excelWidth: 14,
    },
    {
        id: "promedio",
        label: "Nota final del periodo",
        shortLabel: "Nota Final",
        category: "academico",
        defaultSelected: true,
        excelWidth: 14,
    },
    {
        id: "desempeno",
        label: "Nivel de desempeño",
        shortLabel: "Desempeño",
        category: "academico",
        defaultSelected: true,
        excelWidth: 14,
    },
    {
        id: "isPassing",
        label: "Estado de aprobación (Aprobado / Reprobado)",
        shortLabel: "Aprobación",
        category: "academico",
        defaultSelected: false,
        excelWidth: 16,
    },
    {
        id: "asistencia",
        label: "Porcentaje de asistencia",
        shortLabel: "Asistencia",
        category: "academico",
        defaultSelected: true,
        excelWidth: 14,
    },
    {
        id: "guardian",
        label: "Acudiente y teléfono",
        shortLabel: "Acudiente",
        category: "contacto",
        defaultSelected: false,
        excelWidth: 26,
    },
    {
        id: "observations",
        label: "Observaciones registradas",
        shortLabel: "Observaciones",
        category: "academico",
        defaultSelected: false,
        excelWidth: 30,
    },
    {
        id: "signature",
        label: "Espacio para firma / control",
        shortLabel: "Firma / Control",
        category: "formato",
        defaultSelected: false,
        excelWidth: 22,
    },
]

/** Columnas que solo tienen sentido cuando los datos los maneja un colegio. */
const INSTITUTIONAL_ONLY_COLUMNS = ["codigo", "document", "guardian"]

export function exportColumnsFor(isInstitutional: boolean): AvailableColumn[] {
    return isInstitutional ? AVAILABLE_COLUMNS : AVAILABLE_COLUMNS.filter((c) => !INSTITUTIONAL_ONLY_COLUMNS.includes(c.id))
}

export interface ExportStudentsOptions {
    students: Estudiante[]
    className?: string
    periodName?: string
    selectedColumns?: string[]
}

export interface ExportStudentsPdfOptions extends ExportStudentsOptions {
    orientation?: "portrait" | "landscape"
}

function resolveActiveColumns(selectedColumns?: string[]): AvailableColumn[] {
    if (!selectedColumns || selectedColumns.length === 0) {
        return AVAILABLE_COLUMNS.filter((col) => col.defaultSelected)
    }
    return AVAILABLE_COLUMNS.filter((col) => selectedColumns.includes(col.id))
}

function getColumnValue(s: Estudiante, colId: string, index: number): string | number {
    switch (colId) {
        case "index":
            return index + 1
        case "apellidos":
            return s.apellido || "-"
        case "nombres":
            return s.nombre || "-"
        case "nombre":
            // Siempre Apellidos primero y luego Nombres
            return s.apellido ? `${s.apellido} ${s.nombre || ""}`.trim() : (s.nombre || s.fullName || "-")
        case "codigo":
            return s.codigo || "-"
        case "document": {
            const docTipo = formatDocumentType(s.documentType)
            return s.documentNumber ? `${docTipo} ${s.documentNumber}` : docTipo
        }
        case "email":
            return s.email || "-"
        case "status": {
            const estadoInfo = getStudentStatusInfo(s.status ?? s.estado ?? s.isActive)
            return estadoInfo.label
        }
        case "desempeno":
            return s.performanceLevel || (s.desempeno
                ? s.desempeno.charAt(0).toUpperCase() + s.desempeno.slice(1)
                : "-")
        case "promedio": {
            const grade = typeof s.finalGrade === "number" ? s.finalGrade : s.promedio
            return typeof grade === "number" ? Number(grade.toFixed(2)) : "-"
        }
        case "isPassing": {
            if (typeof s.isPassing === "boolean") {
                return s.isPassing ? "Aprobado" : "Reprobado"
            }
            const grade = typeof s.finalGrade === "number" ? s.finalGrade : s.promedio
            return typeof grade === "number" && grade >= 3.0 ? "Aprobado" : "Reprobado"
        }
        case "asistencia":
            return typeof s.asistencia === "number" ? `${s.asistencia}%` : "0%"
        case "guardian":
            return s.guardianName
                ? `${s.guardianName}${s.guardianPhone ? ` (${s.guardianPhone})` : ""}`
                : "-"
        case "observations":
            return s.generalObservations || s.classObservations || "-"
        case "signature":
            return "" // Espacio en blanco para firma o control físico
        default:
            return "-"
    }
}

/**
 * Exporta la lista de estudiantes a un archivo Excel (.xlsx) con las columnas seleccionadas (Apellidos primero).
 */
export async function exportStudentsToExcel({
    students,
    className = "Clase",
    periodName,
    selectedColumns,
}: ExportStudentsOptions) {
    if (!students || students.length === 0) {
        throw new Error("No hay estudiantes para exportar.")
    }

    const { createXlsx } = await import("@/lib/xlsx-writer")

    const activeCols = resolveActiveColumns(selectedColumns)
    const todayStr = new Date().toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
    })

    // 1. Encabezado institucional / Metadatos de la clase
    const headerMetadata = [
        ["LISTA DE ESTUDIANTES"],
        [`Clase: ${className}`],
        [`Periodo: ${periodName || "Todos los periodos"}`],
        [`Fecha de descarga: ${todayStr}`],
        [`Total de estudiantes: ${students.length}`],
        [], // Fila en blanco
    ]

    // 2. Encabezados de las columnas seleccionadas
    const tableHeaders = activeCols.map((c) => c.shortLabel)

    // 3. Filas de datos (Apellidos primero y luego Nombres)
    const dataRows = students.map((s, idx) => {
        return activeCols.map((c) => getColumnValue(s, c.id, idx))
    })

    // 4. Crear el libro con el ancho de cada columna
    const workbook = createXlsx("Estudiantes", [...headerMetadata, tableHeaders, ...dataRows], activeCols.map((c) => c.excelWidth))

    // 5. Descargar archivo .xlsx
    const cleanClassName = className.replace(/[/\\?%*:|"<>]/g, "_").trim() || "Clase"
    const dateStamp = new Date().toISOString().slice(0, 10)
    const filename = `Lista_Estudiantes_${cleanClassName}_${dateStamp}.xlsx`

    const url = URL.createObjectURL(new Blob([workbook], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }))
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
}

/**
 * Exporta la lista de estudiantes a un documento PDF (.pdf) formal, con encabezados SIEMPRE alineados a la izquierda y Apellidos primero.
 */
export async function exportStudentsToPdf({
    students,
    className = "Clase",
    periodName,
    selectedColumns,
    orientation = "landscape",
}: ExportStudentsPdfOptions) {
    if (!students || students.length === 0) {
        throw new Error("No hay estudiantes para exportar.")
    }

    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ])

    const activeCols = resolveActiveColumns(selectedColumns)

    const doc = new jsPDF({
        orientation,
        unit: "mm",
        format: "a4",
    })

    const cleanClassName = className.replace(/[/\\?%*:|"<>]/g, "_").trim() || "Clase"
    const todayStr = new Date().toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
    })

    const headers = activeCols.map((c) => c.shortLabel)
    const dataRows = students.map((s, idx) => {
        return activeCols.map((c) => {
            const val = getColumnValue(s, c.id, idx)
            return typeof val === "number" ? String(val) : val
        })
    })

    autoTable(doc, {
        head: [headers],
        body: dataRows,
        startY: 28,
        theme: "striped",
        headStyles: {
            fillColor: [25, 48, 62], // Brand palette #19303E
            textColor: [255, 255, 255],
            fontStyle: "bold",
            fontSize: activeCols.length > 8 ? 7.5 : 8,
            halign: "left", // SIEMPRE ALINEADOS A LA IZQUIERDA
        },
        bodyStyles: {
            fontSize: activeCols.length > 8 ? 7 : 7.5,
            textColor: [30, 41, 59],
            halign: "left", // SIEMPRE ALINEADOS A LA IZQUIERDA
        },
        styles: {
            cellPadding: 2,
            valign: "middle",
            halign: "left", // SIEMPRE ALINEADOS A LA IZQUIERDA
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252],
        },
        didDrawPage: (data) => {
            // Header del documento alineado a la izquierda
            doc.setFontSize(13)
            doc.setFont("helvetica", "bold")
            doc.setTextColor(25, 48, 62)
            doc.text("LISTA DE ESTUDIANTES", data.settings.margin.left, 11)

            doc.setFontSize(8.5)
            doc.setFont("helvetica", "normal")
            doc.setTextColor(71, 85, 105)
            const metaLine = `Clase: ${className}   |   Periodo: ${periodName || "Todos"}   |   Fecha: ${todayStr}   |   Total: ${students.length} estudiantes`
            doc.text(metaLine, data.settings.margin.left, 17)

            // Línea divisoria decorativa
            doc.setDrawColor(203, 213, 225)
            doc.setLineWidth(0.4)
            doc.line(data.settings.margin.left, 21, doc.internal.pageSize.width - data.settings.margin.right, 21)

            // Footer institucional con número de página
            const pageCount = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages()
            doc.setFontSize(7.5)
            doc.setTextColor(148, 163, 184)
            doc.text(
                `Página ${data.pageNumber} de ${pageCount}`,
                doc.internal.pageSize.width - data.settings.margin.right,
                doc.internal.pageSize.height - 6,
                { align: "right" }
            )
            doc.text(
                "Lenio • Sistema Integral de Gestión Académica",
                data.settings.margin.left,
                doc.internal.pageSize.height - 6
            )
        },
        margin: { top: 25, left: 10, right: 10, bottom: 12 },
    })

    const dateStamp = new Date().toISOString().slice(0, 10)
    const filename = `Lista_Estudiantes_${cleanClassName}_${dateStamp}.pdf`
    doc.save(filename)
}

/**
 * Exporta la lista de estudiantes a un archivo CSV con codificación UTF-8 con BOM y las columnas seleccionadas (Apellidos primero).
 */
export function exportStudentsToCsv({
    students,
    className = "Clase",
    selectedColumns,
}: ExportStudentsOptions) {
    if (!students || students.length === 0) {
        throw new Error("No hay estudiantes para exportar.")
    }

    const activeCols = resolveActiveColumns(selectedColumns)
    const headers = activeCols.map((c) => c.shortLabel)

    const escapeCsv = (val: string | number) => {
        if (val === null || val === undefined) return '""'
        const str = String(val)
        if (str.includes(";") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
            return `"${str.replace(/"/g, '""')}"`
        }
        return `"${str}"`
    }

    const rows = students.map((s, idx) => {
        return activeCols.map((c) => escapeCsv(getColumnValue(s, c.id, idx))).join(";")
    })

    const csvBody = "\uFEFF" + [headers.map(escapeCsv).join(";"), ...rows].join("\r\n")
    const blob = new Blob([csvBody], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const cleanClassName = className.replace(/[/\\?%*:|"<>]/g, "_").trim() || "Clase"
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `Lista_Estudiantes_${cleanClassName}_${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}
