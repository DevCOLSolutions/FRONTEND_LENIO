"use client"

import { useRef, useState } from "react"
import { Sparkles } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { useDiscardActivity, useGenerateActivity, type ActivitySuggestion } from "@/hooks/homeworks/use-activity-suggestion"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"

interface ActivitySuggestionFieldProps {
    claseId: string
    /** Propuesta que está puesta en el formulario */
    suggestionId: string | null
    onGenerated: (suggestion: ActivitySuggestion) => void
    onDiscarded: () => void
}

/** Conexión mínima: el diseño definitivo está en docs/pendientes-siguiente-version.md */
export function ActivitySuggestionField({ claseId, suggestionId, onGenerated, onDiscarded }: ActivitySuggestionFieldProps) {
    const [topic, setTopic] = useState("")
    const generate = useGenerateActivity(claseId)
    const discard = useDiscardActivity(claseId)
    // Evita pedir dos veces si se pulsa Enter mientras la IA responde
    const busy = useRef(false)

    const handleGenerate = () => {
        if (!topic.trim() || busy.current) return
        busy.current = true
        generate.mutate(topic.trim(), {
            onSuccess: (suggestion) => {
                if (suggestionId) discard.mutate(suggestionId)
                onGenerated(suggestion)
            },
            onError: (err) => notify.error("No pudimos generar la actividad", getApiErrorMessage(err, "Inténtalo de nuevo en un momento.")),
            onSettled: () => { busy.current = false },
        })
    }

    return (
        <div className="space-y-1.5">
            <Label htmlFor="hw-ai-topic">Generar con IA (opcional)</Label>
            <div className="flex gap-2">
                <Input
                    id="hw-ai-topic"
                    value={topic}
                    maxLength={500}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleGenerate() } }}
                    placeholder="Tema. Ej. Fracciones equivalentes"
                />
                <Button type="button" variant="outline" onClick={handleGenerate} disabled={!topic.trim() || generate.isPending}>
                    <Sparkles className="size-4" />
                    {generate.isPending ? "Generando…" : "Generar"}
                </Button>
            </div>
            {suggestionId ? (
                <p className="text-xs text-muted-foreground">
                    Revisa la propuesta antes de guardarla; la dejamos como borrador.{" "}
                    <button type="button" className="underline hover:text-foreground" onClick={() => { discard.mutate(suggestionId); onDiscarded() }}>
                        Quitar propuesta
                    </button>
                </p>
            ) : (
                <p className="text-xs text-muted-foreground">Usa el grado y la asignatura de la clase. No escribas nombres de estudiantes.</p>
            )}
        </div>
    )
}
