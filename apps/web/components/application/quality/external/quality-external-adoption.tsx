"use client"

import { sileo } from "sileo"
import { useMe } from "@/hooks/auth/use-me"
import { useDecideQualityEdition } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import type { QualityExternalDetail, QualityExternalEdition } from "@/types/quality-external"
import { QualityDecisionForm } from "../quality-decision-form"
import { QualityExternalOpen } from "./quality-external-open"

interface AdoptionProps {
    data: QualityExternalDetail
    edition: QualityExternalEdition
    /** Falso con Quality en pausa. */
    isActive: boolean
}

/** Confirma que el colegio adopta la edición, o la devuelve diciendo qué corregir. */
export function QualityExternalAdoption({ data: { document, approver, canDecide, canReturn }, edition, isActive }: AdoptionProps) {
    const decide = useDecideQualityEdition()
    const { data: me } = useMe()
    const canAdopt = isActive && canDecide
    const who = approver?.name ?? "quien administra la calidad"
    const isMine = edition.submittedBy.userId === me?.id

    const handleDecide = async (adopt: boolean, text: string) => {
        try {
            await decide.mutateAsync({ documentId: document.publicId, editionId: edition.publicId, attempt: edition.attempt, adopt, text })
            sileo.success(
                adopt
                    ? { title: "El colegio ya lo adoptó", description: "Lo ven todos los miembros en su proceso." }
                    : { title: "Lo devolvimos", description: isMine ? undefined : `Le avisamos a ${edition.submittedBy.name}.` }
            )
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la decisión", description: getApiErrorMessage(err) })
        }
    }

    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-4">
            <div className="space-y-1">
                <h2 className="text-sm font-medium break-words text-foreground">¿Adoptamos «{edition.reference}»?</h2>
                <p className="text-xs text-muted-foreground">
                    La propuso {edition.submittedBy.name} · {formatDateTime(edition.submittedAtUtc)}
                </p>
            </div>
            {approver?.userId !== me?.id && (!canAdopt || approver) && (
                <p className="text-sm text-muted-foreground">
                    {!canAdopt && isMine && !approver ? "Tú la propusiste, así que decide otra persona." : `Falta que decida ${who}.`}
                    {canAdopt && " Tú también puedes, por si no está."}
                </p>
            )}
            <QualityDecisionForm
                acceptLabel="Sí, adoptarlo"
                noteLabel="Soporte (opcional)"
                notePlaceholder="Consejo directivo, acta 03"
                canAccept={canAdopt}
                canReturn={isActive && canReturn}
                isPending={decide.isPending}
                onAccept={(note) => handleDecide(true, note)}
                onReturn={(reason) => handleDecide(false, reason)}
            >
                <QualityExternalOpen documentId={document.publicId} editionId={edition.publicId} officialUrl={edition.officialUrl} hasFile={Boolean(edition.fileName)} />
            </QualityDecisionForm>
        </div>
    )
}
