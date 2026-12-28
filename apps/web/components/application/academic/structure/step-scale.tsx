"use client"

import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { QualityChoice } from "@/components/application/quality/quality-choice"
import { SCALE_PRESETS, scaleLevels, type DraftScale, type ScalePreset } from "@/lib/academic-structure/scale"

const OPTIONS: { value: ScalePreset; title: string; description: string }[] = [
    { value: "five", title: "De 1,0 a 5,0", description: "Se aprueba con 3,0." },
    { value: "ten", title: "De 1,0 a 10,0", description: "Se aprueba con 6,0." },
    { value: "hundred", title: "De 0 a 100", description: "Se aprueba con 60." },
    { value: "words", title: "Solo desempeños, sin números", description: "Bajo, Básico, Alto y Superior." },
]

const FIELDS: { key: "min" | "basic" | "high" | "superior" | "max"; label: string }[] = [
    { key: "min", label: "Nota mínima" },
    { key: "basic", label: "Básico desde (aprueba)" },
    { key: "high", label: "Alto desde" },
    { key: "superior", label: "Superior desde" },
    { key: "max", label: "Nota máxima" },
]

export function StepScale({ scale, onChange }: { scale: DraftScale; onChange: (scale: DraftScale) => void }) {
    return (
        <div className="space-y-6">
            <QualityChoice label="¿Cómo valora tu colegio?" value={scale.preset} options={OPTIONS} onChange={(preset) => onChange(SCALE_PRESETS[preset])} />
            {scale.preset !== "words" && (
                <section className="space-y-4 rounded-lg border border-border bg-card p-4">
                    <div className="grid gap-4 sm:grid-cols-5">
                        {FIELDS.map((f) => (
                            <div key={f.key} className="flex flex-col justify-end gap-1.5">
                                <Label htmlFor={`scale-${f.key}`}>{f.label}</Label>
                                <Input
                                    id={`scale-${f.key}`}
                                    inputMode="decimal"
                                    value={scale[f.key]}
                                    onChange={(e) => onChange({ ...scale, [f.key]: e.target.value })}
                                />
                            </div>
                        ))}
                    </div>
                    <dl className="grid gap-3 border-t border-border pt-4 sm:grid-cols-4">
                        {scaleLevels(scale).map((l) => (
                            <div key={l.name}>
                                <dt className="text-xs text-muted-foreground">{l.name}</dt>
                                <dd className="text-sm font-medium text-foreground">{l.range ?? "Por definir"}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            )}
            <p className="text-xs text-muted-foreground">
                Los cuatro desempeños son los de la escala nacional (Decreto 1290 de 2009). Las notas donde empieza cada uno las define tu colegio.
            </p>
        </div>
    )
}
