"use client"

import React, { useState, useMemo } from "react"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { Input } from "@workspace/ui/components/input"
import {
    FileSpreadsheet,
    Sparkles,
    CheckCircle2,
    Trash2,
    Plus,
    Loader2,
    ArrowRight,
    UserPlus,
    X,
    ClipboardPaste,
    ArrowLeftRight,
    HelpCircle,
} from "lucide-react"
import { useEnrollStudents } from "@/hooks/classes/use-enroll-students"
import { BatchStudentItemDto } from "@/types/student"
import { studentNotices } from "@/lib/student-notices"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useModalStore } from "@/store/modal-store"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { cn } from "@workspace/ui/lib/utils"
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"

interface ClassStudentsEmptyStateProps {
    claseId: string
    className: string
    /** Avisa que se registraron, para mostrar la tabla cargando. */
    onRegistered?: () => void
    /** Dentro de un modal: sin título y ocupando solo el alto disponible. */
    compact?: boolean
}

interface ParsedStudentRow extends BatchStudentItemDto {
    id: string
    originalLine: string
}

type NameOrder = "last_first" | "first_last"

const SAMPLE_EXCEL_TEXT = `Carvajal Gómez\tAna María\t101\tana.carvajal@colegio.edu.co
Carvajal Gómez\tAndrés Felipe\t102\tandres.carvajal@colegio.edu.co
Pérez López\tCarlos Mario\t103\tcarlos.perez@colegio.edu.co
García Rodríguez\tValentina\t104\tvalentina.garcia@colegio.edu.co
Martínez Castro\tSantiago\t105\tsantiago.martinez@colegio.edu.co`

export function ClassStudentsEmptyState({ claseId, className, onRegistered, compact = false }: ClassStudentsEmptyStateProps) {
    // Solo una institución trae su numeración en la lista; en un espacio personal el código lo asigna el servidor
    const isInstitutional = useIsInstitutionalWorkspace()
    const [rawText, setRawText] = useState("")
    const [mode, setMode] = useState<"excel" | "manual">("excel")
    const [nameOrder, setNameOrder] = useState<NameOrder>("last_first") // Default: 2 primeros apellidos, restantes nombres
    const { open } = useModalStore()
    const enrollMutation = useEnrollStudents(claseId)

    // Manual single entry form state
    const [manualFirst, setManualFirst] = useState("")
    const [manualLast, setManualLast] = useState("")
    const [manualCode, setManualCode] = useState("")
    const [manualEmail, setManualEmail] = useState("")
    const [manualList, setManualList] = useState<ParsedStudentRow[]>([])

    // Smart Parser for Excel / Plain text
    const parsedStudents: ParsedStudentRow[] = useMemo(() => {
        if (!rawText.trim()) return []

        const lines = rawText.split(/\r?\n/)
        const results: ParsedStudentRow[] = []

        for (let i = 0; i < lines.length; i++) {
            const rawLine = lines[i]?.trim()
            if (!rawLine) continue

            // Ignorar cabeceras típicas de planillas
            const lowerLine = rawLine.toLowerCase()
            if (
                lowerLine.includes("primer nombre") ||
                (lowerLine.includes("nombre") && lowerLine.includes("apellido")) ||
                lowerLine === "nombres" ||
                lowerLine === "apellidos" ||
                lowerLine === "estudiante" ||
                lowerLine === "first name\tlast name" ||
                lowerLine === "no.\testudiante"
            ) {
                continue
            }

            // 1. Caso Tabulado (Excel o Google Sheets con columnas separadas)
            if (rawLine.includes("\t")) {
                const cols = rawLine.split("\t").map((c) => c.trim()).filter(Boolean)
                if (cols.length >= 2 && cols[0] && cols[1]) {
                    let colA = cols[0]
                    let colB = cols[1]
                    let studentCode: string | null = null
                    let email: string | null = null

                    // Si la Col 1 es un número consecutivo o código (ej: "1\tCarvajal Gómez\tAna María")
                    if (/^\d+$/.test(colA) && cols.length >= 3 && cols[2]) {
                        studentCode = colA
                        colA = cols[1]
                        colB = cols[2]
                        if (cols[3]) {
                            if (cols[3].includes("@")) email = cols[3]
                            else studentCode = studentCode || cols[3]
                        }
                    } else {
                        if (cols[2]) {
                            if (cols[2].includes("@")) email = cols[2]
                            else studentCode = cols[2]
                        }
                        if (cols[3]) {
                            if (cols[3].includes("@")) email = cols[3]
                            else studentCode = studentCode || cols[3]
                        }
                    }

                    let firstName = ""
                    let lastName = ""

                    if (nameOrder === "last_first") {
                        lastName = colA
                        firstName = colB
                    } else {
                        firstName = colA
                        lastName = colB
                    }

                    results.push({
                        id: `parsed_${i}_${Math.random().toString(36).slice(2, 6)}`,
                        studentPublicId: null,
                        newStudentFirstName: firstName.trim().toUpperCase(),
                        newStudentLastName: lastName.trim().toUpperCase(),
                        newStudentCode: studentCode || null,
                        newStudentEmail: email || null,
                        classObservations: null,
                        originalLine: rawLine,
                    })
                    continue
                }
            }

            // 2. Caso separado por punto y coma (;) o coma (,)
            if (rawLine.includes(";") || (rawLine.includes(",") && rawLine.split(",").length >= 2)) {
                const sep = rawLine.includes(";") ? ";" : ","
                const cols = rawLine.split(sep).map((c) => c.trim()).filter(Boolean)
                if (cols.length >= 2 && cols[0] && cols[1]) {
                    const colA = cols[0]
                    const colB = cols[1]
                    const email = cols[2]?.includes("@") ? cols[2] : null
                    const studentCode = !cols[2]?.includes("@") ? cols[2] : null

                    let firstName = ""
                    let lastName = ""
                    if (nameOrder === "last_first") {
                        lastName = colA
                        firstName = colB
                    } else {
                        firstName = colA
                        lastName = colB
                    }

                    results.push({
                        id: `parsed_${i}_${Math.random().toString(36).slice(2, 6)}`,
                        studentPublicId: null,
                        newStudentFirstName: firstName.trim().toUpperCase(),
                        newStudentLastName: lastName.trim().toUpperCase(),
                        newStudentCode: studentCode || null,
                        newStudentEmail: email || null,
                        classObservations: null,
                        originalLine: rawLine,
                    })
                    continue
                }
            }

            // 3. Caso Texto libre o una sola columna copiada de Excel
            // Limpiar numeraciones al inicio (ej: "1.", "01 -", "2)", "[1]")
            const cleanLine = rawLine.replace(/^(\d+[\.\-\)]\s*|\[\d+\]\s*)/, "").trim()
            if (!cleanLine) continue

            // Extraer email si viene incrustado
            const emailMatch = cleanLine.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/)
            const email = emailMatch ? emailMatch[0] : null
            const lineWithoutEmail = email ? cleanLine.replace(email, "").trim() : cleanLine

            const parts = lineWithoutEmail.split(/\s+/).filter(Boolean)
            if (parts.length === 0) continue

            let firstName = ""
            let lastName = ""

            if (nameOrder === "last_first") {
                // Los dos primeros son Apellidos, los restantes son Nombres (Regla escolar Latinoamérica)
                if (parts.length === 1) {
                    lastName = parts[0] ?? ""
                    firstName = ""
                } else if (parts.length === 2) {
                    // 1 apellido, 1 nombre (ej: Gómez Carlos)
                    lastName = parts[0] ?? ""
                    firstName = parts[1] ?? ""
                } else if (parts.length === 3) {
                    // 2 apellidos, 1 nombre (ej: Carvajal Gómez Ana)
                    lastName = `${parts[0] ?? ""} ${parts[1] ?? ""}`.trim()
                    firstName = parts[2] ?? ""
                } else {
                    // 2 apellidos, 2 o más nombres (ej: Carvajal Gómez Ana María)
                    lastName = `${parts[0] ?? ""} ${parts[1] ?? ""}`.trim()
                    firstName = parts.slice(2).join(" ")
                }
            } else {
                // Nombres primero
                if (parts.length === 1) {
                    firstName = parts[0] ?? ""
                    lastName = ""
                } else if (parts.length === 2) {
                    firstName = parts[0] ?? ""
                    lastName = parts[1] ?? ""
                } else if (parts.length === 3) {
                    firstName = `${parts[0] ?? ""} ${parts[1] ?? ""}`.trim()
                    lastName = parts[2] ?? ""
                } else {
                    firstName = `${parts[0] ?? ""} ${parts[1] ?? ""}`.trim()
                    lastName = parts.slice(2).join(" ")
                }
            }

            results.push({
                id: `parsed_${i}_${Math.random().toString(36).slice(2, 6)}`,
                studentPublicId: null,
                newStudentFirstName: firstName.trim().toUpperCase(),
                newStudentLastName: lastName.trim().toUpperCase(),
                newStudentCode: null,
                newStudentEmail: email || null,
                classObservations: null,
                originalLine: rawLine,
            })
        }

        // Ordenar alfabéticamente por Apellidos y luego Nombres (A-Z)
        return results.sort((a, b) => {
            const lastNameComp = (a.newStudentLastName || "").localeCompare(b.newStudentLastName || "", "es", { sensitivity: "base" })
            if (lastNameComp !== 0) return lastNameComp
            return (a.newStudentFirstName || "").localeCompare(b.newStudentFirstName || "", "es", { sensitivity: "base" })
        })
    }, [rawText, nameOrder])

    // Lista activa siempre ordenada alfabéticamente por Apellidos y Nombres
    const activeList = useMemo(() => {
        const list = mode === "excel" ? parsedStudents : manualList
        return [...list].sort((a, b) => {
            const lastNameComp = (a.newStudentLastName || "").localeCompare(b.newStudentLastName || "", "es", { sensitivity: "base" })
            if (lastNameComp !== 0) return lastNameComp
            return (a.newStudentFirstName || "").localeCompare(b.newStudentFirstName || "", "es", { sensitivity: "base" })
        })
    }, [mode, parsedStudents, manualList])

    const showCodes = isInstitutional && activeList.some((s) => s.newStudentCode)

    const handlePasteFromClipboard = async () => {
        try {
            if (navigator?.clipboard?.readText) {
                const text = await navigator.clipboard.readText()
                if (text) {
                    setRawText(text)
                    studentNotices.pasted()
                }
            }
        } catch {
            studentNotices.pasteManually()
        }
    }

    const handleLoadSample = () => {
        setRawText(SAMPLE_EXCEL_TEXT)
        setNameOrder("last_first")
    }

    const handleClear = () => {
        setRawText("")
        setManualList([])
    }

    const handleToggleOrder = () => {
        setNameOrder((prev) => (prev === "last_first" ? "first_last" : "last_first"))
    }

    const handleRemoveParsedRow = (id: string) => {
        if (mode === "excel") {
            const item = parsedStudents.find((s) => s.id === id)
            if (item) {
                const newText = rawText
                    .split(/\r?\n/)
                    .filter((l) => l.trim() !== item.originalLine.trim())
                    .join("\n")
                setRawText(newText)
            }
        } else {
            setManualList((prev) => prev.filter((s) => s.id !== id))
        }
    }

    const handleAddManualStudent = (e: React.FormEvent) => {
        e.preventDefault()
        if (!manualFirst.trim() && !manualLast.trim()) return

        const newItem: ParsedStudentRow = {
            id: `manual_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            studentPublicId: null,
            newStudentFirstName: manualFirst.trim().toUpperCase(),
            newStudentLastName: manualLast.trim().toUpperCase(),
            newStudentCode: manualCode.trim() || null,
            newStudentEmail: manualEmail.trim() || null,
            classObservations: null,
            originalLine: `${manualLast} ${manualFirst}`,
        }

        setManualList((prev) => [...prev, newItem])
        setManualFirst("")
        setManualLast("")
        setManualCode("")
        setManualEmail("")
    }

    const handleEnrollAll = async () => {
        if (activeList.length === 0) return

        try {
            const payload: BatchStudentItemDto[] = activeList.map((s) => ({
                studentPublicId: null,
                newStudentFirstName: s.newStudentFirstName.trim().toUpperCase(),
                newStudentLastName: s.newStudentLastName.trim().toUpperCase(),
                newStudentCode: isInstitutional && s.newStudentCode ? s.newStudentCode.trim().toUpperCase() : null,
                newStudentEmail: s.newStudentEmail ? s.newStudentEmail.trim().toLowerCase() : null,
                classObservations: s.classObservations || null,
            }))

            await enrollMutation.mutateAsync(payload)

            studentNotices.enrolled(payload.length, className)
            onRegistered?.()

            handleClear()
        } catch (err) {
            const msg = getApiErrorMessage(err, "No se pudo matricular a los estudiantes. Intenta nuevamente.")
            studentNotices.enrollFailed(msg)
        }
    }

    return (
        <div className={cn("mx-auto flex h-full w-full max-w-4xl flex-col gap-4", !compact && "min-h-[28rem] py-4")}>
            <div className="shrink-0 space-y-1">
                {!compact && <h3 className="text-lg font-semibold text-foreground">Registra a tus estudiantes</h3>}
                <p className="text-sm text-muted-foreground">
                    Simplemente copia tu lista y pégala aquí. Detectamos los dos primeros
                    términos como apellidos y los siguientes como nombres.
                </p>
            </div>

            <div
                className={cn(
                    "grid min-h-0 flex-1 grid-cols-1 gap-4",
                    compact ? "grid-rows-2" : "grid-rows-[repeat(2,minmax(14rem,1fr))] lg:grid-cols-2 lg:grid-rows-1"
                )}
            >
                {/* Lista pegada */}
                <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-4 py-2">
                        <span className="text-sm font-medium text-foreground">Lista de estudiantes</span>
                        {rawText ? (
                            <Button variant="ghost" size="sm" onClick={handleClear}>
                                <Trash2 className="size-4" />
                                Limpiar
                            </Button>
                        ) : (
                            <Button variant="ghost" size="sm" onClick={handlePasteFromClipboard}>
                                <ClipboardPaste className="size-4" />
                                Pegar
                            </Button>
                        )}
                    </div>
                    <Textarea
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        placeholder="Pega aquí tu lista (Ctrl + V)…"
                        className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent p-4 font-mono text-sm shadow-none focus-visible:ring-0"
                    />
                </div>

                {/* Vista previa */}
                <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
                    <div className="flex items-center justify-between border-b border-border px-4 py-2">
                        <span className="text-sm font-medium text-foreground">Vista previa</span>
                        {activeList.length > 0 && (
                            <span className="text-xs text-muted-foreground">
                                {activeList.length} {activeList.length === 1 ? "estudiante" : "estudiantes"}
                            </span>
                        )}
                    </div>
                    {activeList.length > 0 ? (
                        <div className="min-h-0 flex-1 overflow-y-auto">
                            <Table className="text-sm">
                                <TableHeader className="sticky top-0 bg-card">
                                    <TableRow>
                                        <TableHead className="w-12 text-center">No.</TableHead>
                                        <TableHead>Apellidos</TableHead>
                                        <TableHead>Nombres</TableHead>
                                        {showCodes && <TableHead>Código</TableHead>}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {activeList.map((st, idx) => (
                                        <TableRow key={st.id}>
                                            <TableCell className="text-center text-muted-foreground">{idx + 1}</TableCell>
                                            <TableCell>{st.newStudentLastName}</TableCell>
                                            <TableCell>{st.newStudentFirstName}</TableCell>
                                            {showCodes && <TableCell>{st.newStudentCode ?? "—"}</TableCell>}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/iconos-lenio/configsclase/estudiantes.png" alt="" aria-hidden="true" width={144} height={117} className={cn("object-contain", compact ? "w-20" : "w-36")} />
                            <p className="text-sm font-medium text-foreground">Aún no hay estudiantes</p>
                            <p className="max-w-xs text-xs text-muted-foreground">
                                Pega tu lista {compact ? "arriba" : "a la izquierda"} y verás aquí cómo quedan los apellidos y nombres.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    {activeList.length > 0
                        ? "Verifica que apellidos y nombres estén en las columnas correctas antes de registrar."
                        : "Cuando pegues la lista, podrás revisarla antes de registrarla."}
                </p>
                <Button className="ml-auto" onClick={handleEnrollAll} disabled={enrollMutation.isPending || activeList.length === 0}>
                    {enrollMutation.isPending ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Registrando…
                        </>
                    ) : (
                        <>
                            {!compact && <UserPlus className="size-4" />}
                            Registrar estudiantes{activeList.length > 0 ? ` (${activeList.length})` : ""}
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}
