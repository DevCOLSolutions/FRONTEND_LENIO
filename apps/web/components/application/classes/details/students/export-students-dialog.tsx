"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Download, Loader2 } from "lucide-react"
import { Estudiante } from "@/types/student"
import {
    AVAILABLE_COLUMNS,
    exportColumnsFor,
    exportStudentsToExcel,
    exportStudentsToPdf,
    exportStudentsToCsv,
} from "@/lib/export-students-table"
import { studentNotices } from "@/lib/student-notices"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"

export type ExportFormat = "excel" | "pdf" | "csv"
export type ExportPdfOrientation = "landscape" | "portrait"

export interface ExportStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    className?: string
    students?: Estudiante[]
    allStudents?: Estudiante[]
    hasActiveFilters?: boolean
    periodName?: string
}

export function ExportStudentsDialog({
    open,
    onOpenChange,
    className = "Clase",
    students = [],
    allStudents = [],
    hasActiveFilters = false,
    periodName,
}: ExportStudentsDialogProps) {
    const [format, setFormat] = useState<ExportFormat>("excel")
    const [scope, setScope] = useState<"filtered" | "all">(hasActiveFilters ? "filtered" : "all")
    const [pdfOrientation, setPdfOrientation] = useState<ExportPdfOrientation>("landscape")
    const [isExporting, setIsExporting] = useState(false)

    const columns = exportColumnsFor(useIsInstitutionalWorkspace())

    // Columnas seleccionadas por el usuario
    const [selectedColumns, setSelectedColumns] = useState<string[]>(() =>
        AVAILABLE_COLUMNS.filter((c) => c.defaultSelected).map((c) => c.id)
    )

    const toggleColumn = (colId: string) => {
        setSelectedColumns((prev) => {
            if (prev.includes(colId)) {
                if (prev.length === 1) return prev // No permitir deseleccionar todo
                return prev.filter((id) => id !== colId)
            }
            return [...prev, colId]
        })
    }

    // Determinar la lista a exportar según el alcance elegido
    const fullList = allStudents.length > 0 ? allStudents : students
    const filteredList = students
    const activeList = scope === "filtered" && hasActiveFilters ? filteredList : fullList

    const handleDownload = async () => {
        if (!activeList || activeList.length === 0) {
            studentNotices.exportEmpty()
            return
        }

        if (selectedColumns.length === 0) {
            studentNotices.exportNoColumns()
            return
        }

        const exportColumns = selectedColumns.filter((id) => columns.some((c) => c.id === id))

        setIsExporting(true)
        try {
            if (format === "excel") {
                await exportStudentsToExcel({
                    students: activeList,
                    className,
                    periodName,
                    selectedColumns: exportColumns,
                })
                studentNotices.exported(activeList.length, "Excel (.xlsx)")
            } else if (format === "pdf") {
                await exportStudentsToPdf({
                    students: activeList,
                    className,
                    periodName,
                    selectedColumns: exportColumns,
                    orientation: pdfOrientation,
                })
                studentNotices.exported(activeList.length, "PDF (.pdf)")
            } else if (format === "csv") {
                exportStudentsToCsv({
                    students: activeList,
                    className,
                    periodName,
                    selectedColumns: exportColumns,
                })
                studentNotices.exported(activeList.length, "CSV (.csv)")
            }

            onOpenChange(false)
        } catch (error) {
            console.error("Error en la exportación:", error)
            studentNotices.exportFailed()
        } finally {
            setIsExporting(false)
        }
    }

    const formatLabel = format === "excel" ? "Excel" : format === "pdf" ? "PDF" : "CSV"

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Descargar lista</DialogTitle>
                    <DialogDescription>
                        {className}
                        {periodName ? ` · ${periodName}` : ""} · {activeList.length} {activeList.length === 1 ? "estudiante" : "estudiantes"}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>Formato</Label>
                        <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                                <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                                <SelectItem value="csv">CSV (.csv)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {format === "pdf" && (
                        <div className="space-y-1.5">
                            <Label>Orientación</Label>
                            <Select value={pdfOrientation} onValueChange={(v) => setPdfOrientation(v as ExportPdfOrientation)}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="landscape">Horizontal</SelectItem>
                                    <SelectItem value="portrait">Vertical</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {hasActiveFilters && (
                        <div className="space-y-1.5">
                            <Label>Estudiantes</Label>
                            <Select value={scope} onValueChange={(v) => setScope(v as "filtered" | "all")}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="filtered">Los filtrados ({filteredList.length})</SelectItem>
                                    <SelectItem value="all">Todos ({fullList.length})</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label>Columnas</Label>
                            <button
                                type="button"
                                onClick={() => setSelectedColumns(columns.map((col) => col.id))}
                                className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                            >
                                Seleccionar todas
                            </button>
                        </div>
                        <div className="max-h-56 divide-y divide-border overflow-y-auto rounded-lg border border-border">
                            {columns.map((col) => (
                                <label key={col.id} className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                                    <Checkbox
                                        checked={selectedColumns.includes(col.id)}
                                        onCheckedChange={() => toggleColumn(col.id)}
                                    />
                                    <span className="truncate">{col.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isExporting}>
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        onClick={handleDownload}
                        disabled={isExporting || activeList.length === 0 || selectedColumns.length === 0}
                    >
                        {isExporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        {isExporting ? "Generando…" : `Descargar ${formatLabel}`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
