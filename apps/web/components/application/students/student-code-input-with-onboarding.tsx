"use client"

import React, { useState, useEffect } from "react"
import { Wand2, Sparkles, AlertCircle, Loader2, Check } from "lucide-react"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { uppercaseInput } from "@/lib/uppercase-input"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { useNextStudentCode, getNextStudentCode } from "@/hooks/students/use-next-student-code"
import { useUpdateStudentCodeSettings } from "@/hooks/students/use-update-student-code-settings"

export interface StudentCodeInputWithOnboardingProps {
    value: string
    onChange: (value: string) => void
    error?: string | null
    onErrorClear?: () => void
    isEditMode?: boolean
    workspaceId?: string
    disabled?: boolean
    label?: string
    className?: string
    id?: string
}

export function StudentCodeInputWithOnboarding({
    value,
    onChange,
    error,
    onErrorClear,
    isEditMode = false,
    workspaceId,
    disabled = false,
    label = "Código de Estudiante",
    className = "",
    id = "student-code-input",
}: StudentCodeInputWithOnboardingProps) {
    const isInstitutional = useIsInstitutionalWorkspace()
    const { nextStudentCode, hasConfiguredCode, isLoading: isLoadingNextCode, refetch: refetchCode } = useNextStudentCode(undefined, workspaceId)
    const updateCodeSettingsMutation = useUpdateStudentCodeSettings()

    const [isCustomizing, setIsCustomizing] = useState(false)
    const [customPrefix, setCustomPrefix] = useState("")
    const [bannerDismissed, setBannerDismissed] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)

    // En modo creación, consultar inmediatamente al backend y precargar el próximo correlativo
    useEffect(() => {
        if (!isEditMode && !value) {
            refetchCode().then((res) => {
                if (res.data?.nextStudentCode) {
                    onChange(res.data.nextStudentCode)
                } else if (nextStudentCode) {
                    onChange(nextStudentCode)
                }
            }).catch(() => {
                if (nextStudentCode) onChange(nextStudentCode)
            })
        }
    }, [isEditMode, value, refetchCode, nextStudentCode, onChange])

    // Asistente para regenerar o sugerir el siguiente correlativo
    const handleAssignNextCode = async () => {
        try {
            setIsRefreshing(true)
            const data = await getNextStudentCode(workspaceId)
            if (data?.nextStudentCode) {
                onChange(data.nextStudentCode)
                onErrorClear?.()
            }
        } catch (err) {
            console.error("Error al obtener siguiente código:", err)
        } finally {
            setIsRefreshing(false)
        }
    }

    // Guardar prefijo personalizado de serie institucional
    const handleSavePrefix = async (e: React.FormEvent) => {
        e.preventDefault()
        e.stopPropagation()
        const cleanPrefix = customPrefix.trim().toUpperCase()
        if (!cleanPrefix) return

        try {
            const data = await updateCodeSettingsMutation.mutateAsync({
                prefix: cleanPrefix,
                workspaceId,
            })
            if (data?.nextStudentCode) {
                onChange(data.nextStudentCode)
                onErrorClear?.()
            }
            setIsCustomizing(false)
            setBannerDismissed(true)
        } catch (err) {
            console.error("Error al guardar serie:", err)
        }
    }

    const showOnboardingBanner = !isEditMode && !hasConfiguredCode && !bannerDismissed

    return (
        <div className={`space-y-2 ${className}`}>
            {/* Banner de Just-In-Time Onboarding */}
            {showOnboardingBanner && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-950 dark:text-amber-200 transition-all">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                            <span className="text-base leading-none">💡</span>
                            <div className="space-y-1">
                                <p className="font-medium text-amber-900 dark:text-amber-100">
                                    {isInstitutional ? "¿Tu institución maneja una numeración propia?" : "¿Usas tu propia numeración?"}
                                </p>
                                <p className="text-[11px] text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                                    Puedes usar el formato automático ({nextStudentCode || "EST-0001"}), escribir un código manual para este alumno o{" "}
                                    <button
                                        type="button"
                                        onClick={() => setIsCustomizing((prev) => !prev)}
                                        className="font-semibold text-amber-900 dark:text-amber-100 underline hover:text-amber-950 dark:hover:text-white cursor-pointer"
                                    >
                                        Personalizar serie
                                    </button>
                                    .
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Formulario inline para personalizar serie */}
                    {isCustomizing && (
                        <div className="mt-3 pt-3 border-t border-amber-500/20 space-y-2">
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                <div className="relative flex-1">
                                    <Input
                                        value={customPrefix}
                                        onChange={(e) => {
                                            setCustomPrefix(e.target.value.toUpperCase().slice(0, 20))
                                        }}
                                        placeholder="Prefijo (ej. COL26-, MAT-)"
                                        className="font-mono uppercase bg-background"
                                        maxLength={20}
                                        disabled={updateCodeSettingsMutation.isPending}
                                        autoFocus
                                    />
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleSavePrefix}
                                        disabled={!customPrefix.trim() || updateCodeSettingsMutation.isPending}
                                        className="h-8 text-xs px-3"
                                    >
                                        {updateCodeSettingsMutation.isPending ? (
                                            <Loader2 className="size-3.5 animate-spin mr-1.5" />
                                        ) : (
                                            <Check className="size-3.5 mr-1.5" />
                                        )}
                                        Guardar serie
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setIsCustomizing(false)}
                                        disabled={updateCodeSettingsMutation.isPending}
                                        className="h-8 text-xs px-2.5"
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            </div>
                            <p className="text-[10px] text-amber-800/80 dark:text-amber-400/80">
                                Máximo 20 caracteres alfanuméricos y guiones. Se aplicará a todos los nuevos registros de este colegio.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Label y asistente */}
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id} className="text-xs font-medium">
                    {label} <span className="text-red-500">*</span>
                </Label>
                {nextStudentCode && !value && (
                    <button
                        type="button"
                        onClick={() => {
                            onChange(nextStudentCode)
                            onErrorClear?.()
                        }}
                        className="text-[11px] text-primary hover:underline flex items-center gap-1 font-normal cursor-pointer"
                        title="Asignar siguiente correlativo disponible"
                    >
                        <Sparkles className="size-3" />
                        <span>Sugerido: <strong className="font-mono">{nextStudentCode}</strong></span>
                    </button>
                )}
            </div>

            {/* Input con botón Asistente (Wand2) */}
            <div className="relative flex items-center">
                <Input
                    id={id}
                    value={value}
                    onChange={(e) => {
                        onChange(uppercaseInput(e.target))
                        if (error) onErrorClear?.()
                    }}
                    placeholder="Código del colegio"
                    className={`font-mono pr-10 ${ error ? "border-red-500 focus-visible:ring-red-500" : "" }`}
                    disabled={disabled}
                    required
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleAssignNextCode}
                    disabled={disabled || isRefreshing || isLoadingNextCode}
                    className="absolute right-1 size-7 text-muted-foreground hover:text-foreground hover:bg-muted"
                    title="Regenerar / Siguiente código"
                    aria-label="Regenerar / Siguiente código"
                >
                    {isRefreshing ? (
                        <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                        <Wand2 className="size-3.5 text-primary" />
                    )}
                </Button>
            </div>

            {/* Error Feedback (incluyendo conflicto 409 o campo requerido) */}
            {error && (
                <p className="text-[11px] text-red-500 font-medium flex items-center gap-1 mt-1 leading-tight">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{error}</span>
                </p>
            )}
        </div>
    )
}
