"use client"

import { useRef, useState } from "react"
import { Download, Loader2, Upload } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useImportRoster, useReviewRoster, useRosterTemplate } from "@/hooks/academic/use-student-roster"
import { canImport, countStudents, incomingCount, resultText } from "@/lib/academic/student-roster"
import { getApiErrorMessage } from "@/lib/api/translator"
import { RosterReview } from "./roster-review"

interface StudentRosterDialogProps {
    year: { id: string; name: string }
    onClose: () => void
}

/** Carga los estudiantes con un Excel que trae una hoja por curso: descargar, llenar, subir y confirmar. */
export function StudentRosterDialog({ year, onClose }: StudentRosterDialogProps) {
    const input = useRef<HTMLInputElement>(null)
    const [file, setFile] = useState<File | null>(null)
    const template = useRosterTemplate()
    const review = useReviewRoster()
    const save = useImportRoster()

    const handleTemplate = () =>
        template.mutate(
            { yearId: year.id, yearName: year.name },
            { onError: (err) => sileo.error({ title: "No pudimos descargar la plantilla", description: getApiErrorMessage(err) }) }
        )

    const handleFile = (chosen: File | undefined) => {
        if (!chosen) return
        setFile(chosen)
        review.mutate({ yearId: year.id, file: chosen })
    }

    const handleSave = async () => {
        if (!file) return
        try {
            const result = await save.mutateAsync({ yearId: year.id, file })
            sileo.success({ title: "Estudiantes cargados", description: resultText(result) })
            onClose()
        } catch (err) {
            sileo.error({ title: "No guardamos ningún estudiante", description: getApiErrorMessage(err) })
        }
    }

    const ready = review.data && canImport(review.data) ? incomingCount(review.data) : 0
    const nothingNew = review.data && review.data.totalProblems === 0 && ready === 0

    return (
        <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Cargar estudiantes desde Excel</DialogTitle>
                    <DialogDescription>Año lectivo {year.name}. El archivo trae una hoja por cada curso.</DialogDescription>
                </DialogHeader>

                <ol className="divide-y divide-border rounded-lg border border-border">
                    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">1. Descarga y llena la plantilla</p>
                            <p className="text-sm text-muted-foreground">Pega los estudiantes en la hoja de su curso, desde la celda A4.</p>
                        </div>
                        <Button variant="outline" size="sm" className="shrink-0 self-start sm:self-center" onClick={handleTemplate} disabled={template.isPending}>
                            {template.isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                            Descargar plantilla
                        </Button>
                    </li>
                    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-medium text-foreground">2. Sube el archivo</p>
                            <p className="text-sm break-words text-muted-foreground">
                                {file ? file.name : "Lo revisamos y te mostramos el resultado antes de guardar."}
                            </p>
                        </div>
                        <input
                            ref={input}
                            type="file"
                            hidden
                            accept=".xlsx"
                            aria-label="Archivo de estudiantes"
                            onChange={(e) => {
                                handleFile(e.target.files?.[0])
                                e.target.value = ""
                            }}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0 self-start sm:self-center"
                            onClick={() => input.current?.click()}
                            disabled={review.isPending || save.isPending}
                        >
                            {review.isPending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                            {review.isPending ? "Revisando" : file ? "Subir otra vez" : "Subir archivo"}
                        </Button>
                    </li>
                </ol>

                {review.isError && (
                    <p role="alert" className="text-sm text-destructive">
                        {getApiErrorMessage(review.error, "No pudimos leer el archivo. Inténtalo otra vez.")}
                    </p>
                )}
                {review.data && !review.isPending && <RosterReview review={review.data} />}
                {nothingNew && <p className="text-sm text-muted-foreground">Todos ya están en su curso: no hay nada nuevo que guardar.</p>}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={save.isPending}>
                        Cancelar
                    </Button>
                    <Button onClick={handleSave} disabled={ready === 0 || review.isPending || save.isPending}>
                        {save.isPending && <Loader2 className="size-4 animate-spin" />}
                        {ready > 0 ? `Cargar ${countStudents(ready)}` : "Cargar estudiantes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
