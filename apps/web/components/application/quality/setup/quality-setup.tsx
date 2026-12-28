"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityTemplate, useSetUpQuality } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { confirmedGroups, draftFromTemplate, draftProblem, type DraftGroup } from "@/lib/quality-setup"
import { SetupPeople, type SetupPeopleValue } from "./setup-people"
import { SetupReview } from "./setup-review"
import { SetupStart, type SetupStartValue } from "./setup-start"
import { SetupStructure } from "./setup-structure"

const STEPS = [
    { title: "¿Cómo quieres empezar?", description: "Después puedes cambiarlo todo." },
    { title: "Tus procesos", description: "Desmarca lo que no uses, cambia los nombres y agrega los tuyos." },
    { title: "Personas y año", description: "Quién administra la calidad y cómo se agrupan los registros." },
    { title: "Revisa y crea", description: "Solo al confirmar activamos Lenio Quality y creamos esto." },
]

/** Asistente para activar Quality. Si la persona sale antes de confirmar, no se guarda nada. */
export function QualitySetup() {
    const template = useQualityTemplate()
    const setUp = useSetUpQuality()
    const [step, setStep] = useState(0)
    const [start, setStart] = useState<SetupStartValue>("suggested")
    const [draft, setDraft] = useState<DraftGroup[] | null>(null)
    const [people, setPeople] = useState<SetupPeopleValue>({ administratorUserId: null, yearGrouping: "AcademicYear" })

    const groups = confirmedGroups(draft ?? [])
    const problem = step === 1 ? draftProblem(draft ?? []) : null
    const isLast = step === STEPS.length - 1
    const waiting = step === 0 && start === "suggested" && !template.data

    const chooseStart = (value: SetupStartValue) => {
        if (value === start) return
        setStart(value)
        setDraft(null)
    }

    const next = async () => {
        if (!isLast) {
            // Volver al primer paso y seguir sin cambiar la elección conserva lo que ya se armó
            if (step === 0 && !draft) setDraft(start === "suggested" ? draftFromTemplate(template.data ?? []) : [])
            setStep(step + 1)
            return
        }
        try {
            await setUp.mutateAsync({ groups, ...people })
            sileo.success({ title: "Lenio Quality está listo" })
        } catch (err) {
            sileo.error({ title: "No pudimos crear tu estructura", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ListPageTemplate title={STEPS[step]!.title} description={STEPS[step]!.description} className="max-w-3xl">
            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                    Lenio Quality · Paso {step + 1} de {STEPS.length}
                </p>
                <div className="flex gap-1.5" aria-hidden="true">
                    {STEPS.map((s, i) => (
                        <span key={s.title} className={`h-1 flex-1 rounded-lg ${i <= step ? "bg-primary" : "bg-muted"}`} />
                    ))}
                </div>
            </div>

            {step === 0 && <SetupStart value={start} onChange={chooseStart} error={template.error} onRetry={() => template.refetch()} />}
            {step === 1 && <SetupStructure draft={draft ?? []} onChange={setDraft} />}
            {step === 2 && <SetupPeople value={people} onChange={setPeople} />}
            {step === 3 && <SetupReview groups={groups} people={people} />}

            {problem && (
                <p role="alert" className="text-sm text-destructive">
                    {problem}
                </p>
            )}
            <div className="flex justify-between gap-2 border-t border-border pt-4">
                <Button variant="outline" onClick={() => setStep(step - 1)} disabled={step === 0 || setUp.isPending}>
                    Atrás
                </Button>
                <Button onClick={next} disabled={waiting || Boolean(problem) || setUp.isPending}>
                    {setUp.isPending && <Loader2 className="size-4 animate-spin" />}
                    {isLast ? "Activar y crear" : "Continuar"}
                </Button>
            </div>
        </ListPageTemplate>
    )
}
