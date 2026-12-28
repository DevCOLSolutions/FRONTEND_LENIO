"use client"

import React, { useState, useRef } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    FileSpreadsheet,
    Download,
    UploadCloud,
    CheckCircle2,
    AlertCircle,
    Loader2,
    X,
} from "lucide-react"
import { RegisterStudentPayload, StudentDocumentType } from "@/types/academic-hierarchy"
import { useRegisterStudent } from "@/hooks/academic/use-academic-hierarchy"
import { useNextStudentCode } from "@/hooks/students/use-next-student-code"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

interface StudentImportExcelDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    academicYear?: number
    onSuccess?: () => void
}

interface ParsedStudentRow {
    index: number
    codigo?: string
    primerNombre: string
    segundoNombre?: string
    primerApellido: string
    segundoApellido?: string
    simatCode?: string
    tipoDocumento?: string
    numeroDocumento?: string
    fechaNacimiento?: string
    lugarNacimiento?: string
    nacionalidad?: string
    genero?: string
    email?: string
    direccion?: string
    barrio?: string
    ciudad?: string
    estrato?: number
    zona?: string
    nombreAcudiente?: string
    parentesco?: string
    telefonoAcudiente?: string
    emailAcudiente?: string
    nombrePadre?: string
    telefonoPadre?: string
    nombreMadre?: string
    telefonoMadre?: string
    contactoEmergencia?: string
    telefonoEmergencia?: string
    tipoSangre?: string
    eps?: string
    regimen?: string
    tienePiar?: boolean
    discapacidad?: string
    notasMedicas?: string
    observaciones?: string
    isValid: boolean
    validationError?: string
}

const DOC_TYPE_MAP: Record<string, StudentDocumentType> = {
    TI: "TarjetaIdentidad",
    "TARJETA DE IDENTIDAD": "TarjetaIdentidad",
    CC: "CedulaCiudadania",
    "CEDULA DE CIUDADANIA": "CedulaCiudadania",
    RC: "RegistroCivil",
    "REGISTRO CIVIL": "RegistroCivil",
    CE: "CedulaExtranjeria",
    "CEDULA DE EXTRANJERIA": "CedulaExtranjeria",
    PAS: "Pasaporte",
    PASAPORTE: "Pasaporte",
    PEP: "PEP",
    NONE: "None",
    OTRO: "None",
}

export function StudentImportExcelDialog({
    open,
    onOpenChange,
    academicYear: propYear,
    onSuccess,
}: StudentImportExcelDialogProps) {
    const { selectedYearNumber } = useActiveAcademicYear()
    const academicYear = propYear ?? selectedYearNumber ?? new Date().getFullYear()
    const { label: yearLabel } = useSchoolYear()

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [fileName, setFileName] = useState<string>("")
    const [parsedRows, setParsedRows] = useState<ParsedStudentRow[]>([])
    const [isProcessing, setIsProcessing] = useState(false)
    const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)

    const registerStudentMutation = useRegisterStudent()
    const { nextStudentCode: fallbackNextCode } = useNextStudentCode()

    const validRowsCount = parsedRows.filter((r) => r.isValid).length
    const invalidRowsCount = parsedRows.filter((r) => !r.isValid).length

    // Generar y descargar la plantilla Excel oficial para el año lectivo
    const handleDownloadTemplate = async () => {
        const XLSX = await import("xlsx")
        const headers = [
            "Código (Opcional)",
            "Primer Nombre *",
            "Segundo Nombre",
            "Primer Apellido *",
            "Segundo Apellido",
            "Código SIMAT",
            "Tipo Documento (TI, CC, RC, CE, PAS)",
            "Número Documento",
            "Fecha Nacimiento (AAAA-MM-DD)",
            "Lugar Nacimiento",
            "Nacionalidad",
            "Género (Femenino/Masculino/Otro)",
            "Correo Estudiante",
            "Dirección Residencia",
            "Barrio",
            "Ciudad",
            "Estrato (1-6)",
            "Zona (Urbana/Rural)",
            "Nombre Acudiente",
            "Parentesco (Madre/Padre/Tutor)",
            "Teléfono Acudiente",
            "Correo Acudiente",
            "Nombre Padre",
            "Teléfono Padre",
            "Nombre Madre",
            "Teléfono Madre",
            "Contacto Emergencia",
            "Teléfono Emergencia",
            "Tipo de Sangre (O+, A+, etc.)",
            "EPS",
            "Régimen (Contributivo/Subsidiado/Especial)",
            "Tiene PIAR (Sí/No)",
            "Discapacidad",
            "Observaciones Médicas",
            "Observaciones Generales",
        ]

        const sampleRows = [
            [
                "EST-0001",
                "SOFÍA",
                "MARÍA",
                "RODRÍGUEZ",
                "PÉREZ",
                "10258963",
                "TI",
                "1025896321",
                "2010-05-14",
                "Bogotá",
                "Colombiana",
                "Femenino",
                "sofia.rodriguez@colegio.edu.co",
                "Calle 45 # 12-34",
                "Teusaquillo",
                "Bogotá",
                3,
                "Urbana",
                "CAROLINA PÉREZ",
                "Madre",
                "3101234567",
                "carolina.perez@email.com",
                "CARLOS RODRÍGUEZ",
                "3115554433",
                "CAROLINA PÉREZ",
                "3101234567",
                "JUAN RODRÍGUEZ",
                "3119876543",
                "O+",
                "Sanitas",
                "Contributivo",
                "No",
                "Ninguna",
                "Alérgica a penicilina",
                `Matrícula ordinaria año lectivo ${yearLabel}`,
            ],
            [
                "",
                "SANTIAGO",
                "ANDRÉS",
                "GÓMEZ",
                "MARTÍNEZ",
                "10345678",
                "TI",
                "1034567890",
                "2010-08-22",
                "Medellín",
                "Colombiana",
                "Masculino",
                "santiago.gomez@colegio.edu.co",
                "Carrera 8 # 20-50",
                "Chapinero",
                "Bogotá",
                4,
                "Urbana",
                "ANDRÉS GÓMEZ",
                "Padre",
                "3207654321",
                "andres.gomez@email.com",
                "ANDRÉS GÓMEZ",
                "3207654321",
                "MARÍA MARTÍNEZ",
                "3158765432",
                "MARÍA MARTÍNEZ",
                "3158765432",
                "A+",
                "Sura",
                "Contributivo",
                "Sí",
                "Baja visión",
                "Uso permanente de lentes",
                `Estudiante nuevo para el año ${yearLabel}`,
            ],
        ]

        const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows])
        ws["!cols"] = headers.map(() => ({ wch: 22 }))

        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, "Estudiantes")
        XLSX.writeFile(wb, `Plantilla_Estudiantes_Lenio_${yearLabel}.xlsx`)

        sileo.success({
            title: "Plantilla descargada",
            description: `Se descargó la plantilla oficial para el año lectivo ${yearLabel}.`,
        })
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setFileName(file.name)
        const reader = new FileReader()

        reader.onload = async (evt) => {
            try {
                const XLSX = await import("xlsx")
                const bstr = evt.target?.result
                const wb = XLSX.read(bstr, { type: "binary" })
                const firstSheetName = wb.SheetNames[0]
                if (!firstSheetName) {
                    sileo.error({
                        title: "Archivo sin hojas",
                        description: "El archivo Excel no contiene ninguna hoja válida.",
                    })
                    return
                }
                const ws = wb.Sheets[firstSheetName]
                if (!ws) {
                    sileo.error({
                        title: "Hoja ilegible",
                        description: "No fue posible leer la hoja de cálculo seleccionada.",
                    })
                    return
                }
                const data: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1 })

                if (!data || data.length < 2) {
                    sileo.error({
                        title: "Archivo sin registros",
                        description: "El archivo no contiene filas de datos para procesar.",
                    })
                    return
                }

                // Encabezados en fila 0
                const rawHeaders: string[] = (data[0] || []).map((h: unknown) => String(h || "").trim().toLowerCase())
                const headerMap: Record<string, number> = {}
                rawHeaders.forEach((h, idx) => {
                    if (h) headerMap[h] = idx
                })

                const getVal = (row: unknown[], ...patterns: string[]): string => {
                    for (const p of patterns) {
                        const low = p.toLowerCase()
                        for (const [header, colIdx] of Object.entries(headerMap)) {
                            if (header.includes(low)) {
                                const v = row[colIdx]
                                if (v !== undefined && v !== null && String(v).trim() !== "") {
                                    return String(v).trim()
                                }
                            }
                        }
                    }
                    return ""
                }

                const rows: ParsedStudentRow[] = []

                for (let i = 1; i < data.length; i++) {
                    const row = data[i]
                    if (!row || row.every((c: unknown) => c === undefined || c === null || String(c).trim() === "")) {
                        continue
                    }

                    // Resolver nombres y apellidos con soporte para columnas compuestas o separadas
                    let primerNombre = getVal(row, "primer nombre", "nombres")
                    let segundoNombre = getVal(row, "segundo nombre")
                    let primerApellido = getVal(row, "primer apellido", "apellidos")
                    let segundoApellido = getVal(row, "segundo apellido")

                    // Fallback por índice legacy si los encabezados no coincidieron
                    if (!primerNombre && row[1]) {
                        const parts = String(row[1]).trim().split(/\s+/)
                        primerNombre = parts[0] || ""
                        segundoNombre = parts.slice(1).join(" ")
                    }
                    if (!primerApellido && row[2]) {
                        const parts = String(row[2]).trim().split(/\s+/)
                        primerApellido = parts[0] || ""
                        segundoApellido = parts.slice(1).join(" ")
                    }

                    const codigo = getVal(row, "código", "codigo") || (row[0] ? String(row[0]).trim() : "")
                    const simatCode = getVal(row, "simat")
                    const tipoDocumento = getVal(row, "tipo documento", "tipo doc", "documento tipo") || (row[3] ? String(row[3]).trim().toUpperCase() : "")
                    const numeroDocumento = getVal(row, "número documento", "numero documento", "documento", "identificación") || (row[4] ? String(row[4]).trim() : "")
                    const fechaNacimiento = getVal(row, "fecha nacimiento", "nacimiento") || (row[5] ? String(row[5]).trim() : "")
                    const lugarNacimiento = getVal(row, "lugar nacimiento", "municipio nacimiento")
                    const nacionalidad = getVal(row, "nacionalidad") || "Colombiana"
                    const genero = getVal(row, "género", "genero", "sexo") || (row[6] ? String(row[6]).trim() : "")
                    const email = getVal(row, "correo estudiante", "email estudiante", "correo") || (row[7] ? String(row[7]).trim() : "")
                    const direccion = getVal(row, "dirección", "direccion", "domicilio") || (row[8] ? String(row[8]).trim() : "")
                    const barrio = getVal(row, "barrio")
                    const ciudad = getVal(row, "ciudad", "municipio") || (row[9] ? String(row[9]).trim() : "")
                    const estratoRaw = getVal(row, "estrato")
                    const estrato = estratoRaw ? parseInt(estratoRaw, 10) : undefined
                    const zona = getVal(row, "zona") || "Urbana"

                    const nombreAcudiente = getVal(row, "nombre acudiente", "acudiente") || (row[10] ? String(row[10]).trim() : "")
                    const parentesco = getVal(row, "parentesco") || (row[11] ? String(row[11]).trim() : "")
                    const telefonoAcudiente = getVal(row, "teléfono acudiente", "telefono acudiente", "celular acudiente") || (row[12] ? String(row[12]).trim() : "")
                    const emailAcudiente = getVal(row, "correo acudiente", "email acudiente") || (row[13] ? String(row[13]).trim() : "")

                    const nombrePadre = getVal(row, "nombre padre", "padre")
                    const telefonoPadre = getVal(row, "teléfono padre", "telefono padre", "celular padre")
                    const nombreMadre = getVal(row, "nombre madre", "madre")
                    const telefonoMadre = getVal(row, "teléfono madre", "telefono madre", "celular madre")

                    const contactoEmergencia = getVal(row, "contacto emergencia", "emergencia nombre") || (row[14] ? String(row[14]).trim() : "")
                    const telefonoEmergencia = getVal(row, "teléfono emergencia", "telefono emergencia", "emergencia teléfono") || (row[15] ? String(row[15]).trim() : "")
                    const tipoSangre = getVal(row, "tipo de sangre", "tipo sangre", "rh") || (row[16] ? String(row[16]).trim() : "")
                    const eps = getVal(row, "eps")
                    const regimen = getVal(row, "régimen", "regimen")
                    const piarRaw = getVal(row, "piar")
                    const tienePiar = piarRaw ? ["si", "sí", "true", "1", "yes"].includes(piarRaw.toLowerCase()) : false
                    const discapacidad = getVal(row, "discapacidad", "condición")
                    const notasMedicas = getVal(row, "observaciones médicas", "notas médicas", "médicas") || (row[17] ? String(row[17]).trim() : "")
                    const observaciones = getVal(row, "observaciones generales", "observaciones") || (row[18] ? String(row[18]).trim() : "")

                    let isValid = true
                    let validationError = ""

                    if (!primerNombre) {
                        isValid = false
                        validationError = "Falta el nombre obligatorio"
                    } else if (!primerApellido) {
                        isValid = false
                        validationError = "Falta el apellido obligatorio"
                    }

                    rows.push({
                        index: i,
                        codigo,
                        primerNombre,
                        segundoNombre,
                        primerApellido,
                        segundoApellido,
                        simatCode,
                        tipoDocumento,
                        numeroDocumento,
                        fechaNacimiento,
                        lugarNacimiento,
                        nacionalidad,
                        genero,
                        email,
                        direccion,
                        barrio,
                        ciudad,
                        estrato: estrato === undefined || isNaN(estrato) ? undefined : estrato,
                        zona,
                        nombreAcudiente,
                        parentesco,
                        telefonoAcudiente,
                        emailAcudiente,
                        nombrePadre,
                        telefonoPadre,
                        nombreMadre,
                        telefonoMadre,
                        contactoEmergencia,
                        telefonoEmergencia,
                        tipoSangre,
                        eps,
                        regimen,
                        tienePiar,
                        discapacidad,
                        notasMedicas,
                        observaciones,
                        isValid,
                        validationError,
                    })
                }

                setParsedRows(rows)

                if (rows.length > 0) {
                    sileo.success({
                        title: "Archivo leído correctamente",
                        description: `Se detectaron ${rows.length} registros (${rows.filter((r) => r.isValid).length} válidos).`,
                    })
                }
            } catch {
                sileo.error({
                    title: "Error al procesar archivo",
                    description: "No fue posible leer el archivo Excel. Verifica el formato.",
                })
            }
        }

        reader.readAsBinaryString(file)
    }

    const handleClearFile = () => {
        setFileName("")
        setParsedRows([])
        setProgress(null)
        if (fileInputRef.current) fileInputRef.current.value = ""
    }

    const handleImportSubmit = async () => {
        const validRows = parsedRows.filter((r) => r.isValid)
        if (validRows.length === 0) return

        setIsProcessing(true)
        setProgress({ current: 0, total: validRows.length })

        let successCount = 0
        let errorCount = 0

        for (let idx = 0; idx < validRows.length; idx++) {
            const row = validRows[idx]
            if (!row) continue
            setProgress({ current: idx + 1, total: validRows.length })

            const docTypeResolved = DOC_TYPE_MAP[row.tipoDocumento?.toUpperCase() || ""] || "TarjetaIdentidad"

            const finalCode =
                row.codigo ||
                (fallbackNextCode
                    ? `${fallbackNextCode.replace(/\d+$/, "")}${String(
                          (parseInt(fallbackNextCode.match(/\d+$/)?.[0] || "1", 10) + idx)
                      ).padStart(4, "0")}`
                    : `EST-${academicYear}-${String(idx + 1).padStart(4, "0")}`)

            const payload: RegisterStudentPayload = {
                firstName: row.primerNombre.toUpperCase(),
                middleName: row.segundoNombre?.toUpperCase() || undefined,
                lastName: row.primerApellido.toUpperCase(),
                secondSurname: row.segundoApellido?.toUpperCase() || undefined,
                studentCode: finalCode.toUpperCase(),
                simatCode: row.simatCode || undefined,
                documentType: docTypeResolved,
                documentNumber: row.numeroDocumento || undefined,
                birthDate: row.fechaNacimiento || undefined,
                birthLocation: row.lugarNacimiento || undefined,
                nationality: row.nacionalidad || undefined,
                gender: row.genero || undefined,
                email: row.email?.toLowerCase() || undefined,
                address: row.direccion || undefined,
                neighborhood: row.barrio || undefined,
                city: row.ciudad || undefined,
                stratum: row.estrato,
                zone: row.zona,
                guardianName: row.nombreAcudiente || undefined,
                guardianRelationship: row.parentesco || undefined,
                guardianPhone: row.telefonoAcudiente || undefined,
                guardianEmail: row.emailAcudiente?.toLowerCase() || undefined,
                fatherName: row.nombrePadre || undefined,
                fatherPhone: row.telefonoPadre || undefined,
                motherName: row.nombreMadre || undefined,
                motherPhone: row.telefonoMadre || undefined,
                emergencyContactName: row.contactoEmergencia || undefined,
                emergencyContactPhone: row.telefonoEmergencia || undefined,
                bloodType: row.tipoSangre || undefined,
                eps: row.eps || undefined,
                affiliationRegime: row.regimen || undefined,
                hasPiar: row.tienePiar,
                disabilityType: row.discapacidad || undefined,
                medicalNotes: row.notasMedicas || undefined,
                generalObservations: row.observaciones || undefined,
            }

            try {
                await registerStudentMutation.mutateAsync(payload)
                successCount++
            } catch {
                errorCount++
            }
        }

        setIsProcessing(false)
        setProgress(null)

        if (successCount > 0) {
            sileo.success({
                title: "Importación completada",
                description: `Se registraron exitosamente ${successCount} estudiantes en el directorio institucional (${yearLabel}).`,
            })
            onOpenChange(false)
            handleClearFile()
            onSuccess?.()
        } else {
            sileo.error({
                title: "Fallo en la importación",
                description: `No fue posible registrar los estudiantes. Errores: ${errorCount}.`,
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl rounded-lg border border-border bg-card p-6 shadow-sm max-h-[90vh] flex flex-col">
                <DialogHeader className="space-y-1 text-left shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border">
                                <FileSpreadsheet className="size-4" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-semibold text-foreground">
                                    Importación Rápida desde Excel
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground">
                                    Carga masiva de expedientes para el año lectivo {yearLabel}
                                </DialogDescription>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleDownloadTemplate}
                            className="gap-1.5 text-xs h-8"
                        >
                            <Download className="size-3.5" />
                            <span>Descargar Plantilla .xlsx</span>
                        </Button>
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-1">
                    {!fileName ? (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-foreground/40 hover:bg-muted/30 transition-all cursor-pointer space-y-2 bg-muted/10"
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx, .xls, .csv"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <div className="size-10 rounded-lg bg-muted flex items-center justify-center mx-auto text-muted-foreground border border-border">
                                <UploadCloud className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-foreground">
                                    Haz clic para seleccionar o arrastra tu archivo Excel
                                </p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Formatos permitidos: .xlsx, .xls, .csv con encabezados oficiales
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-lg border border-border bg-muted/20 p-3 flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                                    <FileSpreadsheet className="size-4" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-medium text-foreground truncate">{fileName}</p>
                                    <p className="text-muted-foreground text-xs">
                                        {parsedRows.length} registros detectados ({validRowsCount} válidos, {invalidRowsCount} errores)
                                    </p>
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={handleClearFile}
                                disabled={isProcessing}
                                className="size-7 text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </Button>
                        </div>
                    )}

                    {isProcessing && progress && (
                        <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-1.5 text-xs">
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <Loader2 className="size-3.5 animate-spin text-foreground" />
                                    <span>Importando expedientes escolares...</span>
                                </span>
                                <span className="font-mono font-medium text-foreground">
                                    {progress.current} de {progress.total}
                                </span>
                            </div>
                            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-foreground transition-all duration-200"
                                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {parsedRows.length > 0 && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-foreground">Vista Previa de Registros</span>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">
                                        Válidos: {validRowsCount}
                                    </Badge>
                                    {invalidRowsCount > 0 && (
                                        <Badge variant="destructive" className="text-xs">
                                            Con errores: {invalidRowsCount}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-lg border border-border overflow-hidden">
                                <Table className="text-xs">
                                    <TableHeader>
                                        <TableRow className="bg-muted/40">
                                            <TableHead className="w-10">#</TableHead>
                                            <TableHead>Estado</TableHead>
                                            <TableHead>Estudiante</TableHead>
                                            <TableHead>Documento</TableHead>
                                            <TableHead>SIMAT</TableHead>
                                            <TableHead>Acudiente / Contacto</TableHead>
                                            <TableHead>PIAR</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {parsedRows.slice(0, 10).map((r) => {
                                            const fullName = [r.primerNombre, r.segundoNombre, r.primerApellido, r.segundoApellido]
                                                .filter(Boolean)
                                                .join(" ")
                                            return (
                                                <TableRow key={r.index} className={!r.isValid ? "bg-destructive/5" : ""}>
                                                    <TableCell className="font-mono text-muted-foreground">{r.index}</TableCell>
                                                    <TableCell>
                                                        {r.isValid ? (
                                                            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                                                <CheckCircle2 className="size-3.5 shrink-0" />
                                                                <span className="text-[11px]">Válido</span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center gap-1 text-destructive">
                                                                <AlertCircle className="size-3.5 shrink-0" />
                                                                <span className="text-[11px] truncate max-w-[140px]">{r.validationError}</span>
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        <div>{fullName || "—"}</div>
                                                        {r.codigo && <span className="font-mono text-[10px] text-muted-foreground">{r.codigo}</span>}
                                                    </TableCell>
                                                    <TableCell className="font-mono">
                                                        {r.numeroDocumento ? `${r.tipoDocumento || "DOC"} ${r.numeroDocumento}` : "—"}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-[11px]">
                                                        {r.simatCode || "—"}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div>{r.nombreAcudiente || "—"}</div>
                                                        {r.telefonoAcudiente && (
                                                            <span className="font-mono text-[10px] text-muted-foreground">{r.telefonoAcudiente}</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {r.tienePiar ? (
                                                            <Badge variant="outline" className="text-[10px] h-4 px-1 border-border">PIAR</Badge>
                                                        ) : (
                                                            <span className="text-muted-foreground text-[11px]">—</span>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>

                            {parsedRows.length > 10 && (
                                <p className="text-[11px] text-muted-foreground text-center">
                                    Mostrando los primeros 10 de {parsedRows.length} registros cargados.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <DialogFooter className="flex items-center justify-between pt-3 border-t border-border shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isProcessing}
                    >
                        Cerrar
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        onClick={handleImportSubmit}
                        disabled={isProcessing || validRowsCount === 0}
                        className="gap-1.5"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Importando ({progress?.current || 0}/{progress?.total || 0})...</span>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="size-3.5" />
                                <span>Importar {validRowsCount} Estudiantes</span>
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
