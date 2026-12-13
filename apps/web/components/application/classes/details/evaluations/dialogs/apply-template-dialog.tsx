"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
    useGradingTemplates,
    useApplyGradingTemplate,
    useSaveTemplateFromClass,
} from "@/hooks/evaluations/use-grading-templates"
import { sileo } from "sileo"
import { BookTemplate, Download, Save, Check } from "lucide-react"

interface ApplyTemplateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
}

export function ApplyTemplateDialog({ open, onOpenChange, classId }: ApplyTemplateDialogProps) {
    const { data: templates = [], isLoading } = useGradingTemplates()
    const applyTemplate = useApplyGradingTemplate(classId)
    const saveFromClass = useSaveTemplateFromClass(classId)

    const [activeTab, setActiveTab] = useState<"apply" | "save">("apply")
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")
    const [templateName, setTemplateName] = useState<string>("")
    const [templateDesc, setTemplateDesc] = useState<string>("")

    const handleApply = async () => {
        if (!selectedTemplateId) {
            sileo.error({ title: "Selección requerida", description: "Selecciona una plantilla de la lista." })
            return
        }

        try {
            await applyTemplate.mutateAsync({ templateId: selectedTemplateId })
            sileo.success({
                title: "Plantilla aplicada",
                description: "La estructura de evaluación fue actualizada según la plantilla institucional.",
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al aplicar plantilla",
                description: err?.message || "No se pudo aplicar la plantilla.",
            })
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        const trimmed = templateName.trim()
        if (!trimmed) {
            sileo.error({ title: "Campo requerido", description: "Ingresa el nombre de la plantilla." })
            return
        }

        try {
            await saveFromClass.mutateAsync({ name: trimmed, description: templateDesc.trim() || undefined })
            sileo.success({
                title: "Plantilla guardada",
                description: `Se guardó "${trimmed}" en el repositorio de plantillas institucionales.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al guardar plantilla",
                description: err?.message || "No se pudo guardar la plantilla.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <DialogHeader className="space-y-1">
                    <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <BookTemplate className="size-5 text-[#19303E] dark:text-emerald-400" />
                        Plantillas de Evaluación Institucionales
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500">
                        Aplica esquemas de evaluación preconfigurados o comparte la configuración de esta clase.
                    </DialogDescription>
                </DialogHeader>

                {/* Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl my-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab("apply")}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            activeTab === "apply"
                                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                    >
                        Aplicar Plantilla Existente
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("save")}
                        className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                            activeTab === "save"
                                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                    >
                        Guardar como Plantilla
                    </button>
                </div>

                {activeTab === "apply" ? (
                    <div className="space-y-3 pt-1">
                        {isLoading ? (
                            <div className="p-6 text-center text-xs text-slate-500">Cargando plantillas...</div>
                        ) : templates.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-500 border border-dashed rounded-xl">
                                No hay plantillas guardadas en este colegio o workspace.
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {templates.map((tpl) => (
                                    <div
                                        key={tpl.id}
                                        onClick={() => setSelectedTemplateId(tpl.id)}
                                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                                            selectedTemplateId === tpl.id
                                                ? "bg-slate-50 dark:bg-slate-800 border-[#19303E] dark:border-emerald-500 shadow-xs"
                                                : "bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                                        }`}
                                    >
                                        <div className="space-y-0.5 min-w-0 pr-2">
                                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                                {tpl.name}
                                            </p>
                                            {tpl.description && (
                                                <p className="text-[11px] text-slate-500 truncate">{tpl.description}</p>
                                            )}
                                        </div>
                                        {selectedTemplateId === tpl.id && (
                                            <span className="size-5 rounded-full bg-[#19303E] text-white flex items-center justify-center shrink-0">
                                                <Check className="size-3 stroke-[3]" />
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <DialogFooter className="pt-3 gap-2">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-xs rounded-xl">
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                disabled={!selectedTemplateId || applyTemplate.isPending}
                                onClick={handleApply}
                                className="h-9 text-xs rounded-xl !bg-[#19303E] !text-white"
                            >
                                {applyTemplate.isPending ? "Aplicando..." : "Aplicar a esta Clase"}
                            </Button>
                        </DialogFooter>
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="space-y-3 pt-1">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Nombre de la plantilla <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                value={templateName}
                                onChange={(e) => setTemplateName(e.target.value)}
                                placeholder="Ej. Sistema Estándar 4 Periodos Bachillerato"
                                className="rounded-xl"
                                autoFocus
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Descripción
                            </Label>
                            <Input
                                value={templateDesc}
                                onChange={(e) => setTemplateDesc(e.target.value)}
                                placeholder="Ej. Ponderación 25% por periodo con cortes parciales..."
                                className="rounded-xl"
                            />
                        </div>

                        <DialogFooter className="pt-3 gap-2">
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-xs rounded-xl">
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={saveFromClass.isPending}
                                className="h-9 text-xs rounded-xl !bg-[#19303E] !text-white"
                            >
                                {saveFromClass.isPending ? "Guardando..." : "Guardar Plantilla"}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
