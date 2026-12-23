"use client"

import { Check, Palette, Shuffle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { lenioPalette } from "@/lib/palette"
import { WizardFormState } from "../types"
import { randomClassStyle } from "../class-style"
import { StepHeader } from "../step-header"
import { WizardCard } from "../wizard-fields"

interface StepStyleProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
}

/** La tarjeta de la clase tal como se verá en la lista, con el color y el ícono elegidos. */
export function ClassStylePreview({ formData, subtitle }: { formData: Pick<WizardFormState, "name" | "paletteId" | "iconId" | "courseIdentifier">; subtitle?: string }) {
    const color = lenioPalette.find((c) => c.id === formData.paletteId) ?? lenioPalette[0]!
    return (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex h-20 items-end p-3" style={{ backgroundColor: color.hex }}>
                <span className="flex size-10 items-center justify-center rounded-lg bg-card text-foreground">
                    <WorkspaceIcon iconId={formData.iconId} size={22} />
                </span>
            </div>
            <div className="space-y-0.5 p-3">
                <p className="truncate text-sm font-medium text-foreground">{formData.name || "Tu clase"}</p>
                <p className="truncate text-xs text-muted-foreground">
                    {subtitle ?? (formData.courseIdentifier ? `Grupo ${formData.courseIdentifier.toUpperCase()}` : "Sin grupo")}
                </p>
            </div>
        </div>
    )
}

/** Paso 5: el estilo de la clase. Llega con un color y un ícono propuestos; el docente puede cambiarlos. */
export function StepStyle({ formData, onChange }: StepStyleProps) {
    return (
        <div className="mx-auto max-w-4xl space-y-4">
            <StepHeader title="Estilo de la clase" description="Lenio te propuso uno. Cámbialo si quieres." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_14rem]">
                <WizardCard title="Color e ícono" subtitle="Te ayudan a reconocer tu clase de un vistazo." icon={Palette}>
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Color</Label>
                        <div className="flex flex-wrap gap-2">
                            {lenioPalette.map((color) => {
                                const isSelected = formData.paletteId === color.id
                                return (
                                    <Button
                                        type="button"
                                        key={color.id}
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => onChange({ paletteId: color.id })}
                                        title={color.name}
                                        aria-label={color.name}
                                        aria-pressed={isSelected}
                                        className={cn("hover:opacity-90", isSelected && "ring-2 ring-foreground ring-offset-2 ring-offset-background")}
                                        style={{ backgroundColor: color.hex }}
                                    >
                                        {isSelected && <Check className="size-4" style={{ color: color.text }} />}
                                    </Button>
                                )
                            })}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Ícono</Label>
                        <IconPicker kind="class" value={formData.iconId} onChange={(iconId) => onChange({ iconId, isIconManuallyEdited: true })} />
                    </div>
                    <Button type="button" variant="outline" onClick={() => onChange({ ...randomClassStyle(), isIconManuallyEdited: true })}>
                        <Shuffle className="size-4" />
                        Sorprenderme otra vez
                    </Button>
                </WizardCard>

                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Así se verá en tu lista de clases</p>
                    <ClassStylePreview formData={formData} />
                </div>
            </div>
        </div>
    )
}
