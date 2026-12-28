"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"

interface DecisionFormProps {
    /** Lo que dice el botón de aceptar. */
    acceptLabel: string
    noteLabel: string
    notePlaceholder: string
    canAccept: boolean
    canReturn: boolean
    isPending: boolean
    onAccept: (note: string) => void
    onReturn: (reason: string) => void
    /** Otros botones, antes de decidir. */
    children?: React.ReactNode
}

/** Aceptar, con un soporte opcional, o devolver diciendo qué corregir. */
export function QualityDecisionForm({ acceptLabel, noteLabel, notePlaceholder, canAccept, canReturn, isPending, onAccept, onReturn, children }: DecisionFormProps) {
    const [returning, setReturning] = useState(false)
    const [reason, setReason] = useState("")
    const [note, setNote] = useState("")

    if (returning) {
        return (
            <form
                className="space-y-3"
                onSubmit={(e) => {
                    e.preventDefault()
                    onReturn(reason.trim())
                }}
            >
                <Field>
                    <FieldLabel htmlFor="quality-return-reason">Qué hay que corregir</FieldLabel>
                    <Textarea id="quality-return-reason" autoFocus value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
                </Field>
                <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={isPending || !reason.trim()}>
                        {isPending && <Loader2 className="size-4 animate-spin" />}
                        Devolver
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => setReturning(false)} disabled={isPending}>
                        Cancelar
                    </Button>
                </div>
            </form>
        )
    }
    return (
        <>
            {canAccept && (
                <Field className="max-w-md">
                    <FieldLabel htmlFor="quality-approval-note">{noteLabel}</FieldLabel>
                    <Input id="quality-approval-note" value={note} maxLength={200} placeholder={notePlaceholder} onChange={(e) => setNote(e.target.value)} />
                </Field>
            )}
            <div className="flex flex-wrap gap-2">
                {children}
                {canAccept && (
                    <Button size="sm" onClick={() => onAccept(note.trim())} disabled={isPending}>
                        {isPending && <Loader2 className="size-4 animate-spin" />}
                        {acceptLabel}
                    </Button>
                )}
                {canReturn && (
                    <Button variant="outline" size="sm" onClick={() => setReturning(true)} disabled={isPending}>
                        Devolver con cambios
                    </Button>
                )}
            </div>
        </>
    )
}
