"use client"

import type { ReactNode } from "react"
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Marker, MarkerContent, MarkerIcon } from "@workspace/ui/components/marker"
import { Spinner } from "@workspace/ui/components/spinner"
import type { AiPendingActionView } from "@/types/ai"

interface Props {
  action: AiPendingActionView
  confirmLabel: string
  rejectLabel: string
  destructive?: boolean
  onConfirm: () => void
  onReject: () => void
  /** Algo extra junto al mensaje de "hecho", como el enlace a lo que se creó. */
  approvedExtra?: ReactNode
  /** Texto corto del estado "hecho" cuando otro mensaje ya cuenta lo que pasó. */
  approvedText?: string
}

/** Botones y estados de cualquier propuesta de IA de Lenio: pendiente, aprobando, hecha, descartada, vencida o con error. */
export function AiActionFooter({ action, confirmLabel, rejectLabel, destructive, onConfirm, onReject, approvedExtra, approvedText }: Props) {
  const pending = action.status === "pending"
  const approving = action.status === "approving"

  return (
    <div className="flex flex-col gap-3 border-t border-border p-3 empty:hidden">
      {action.errorMessage && (
        <Marker role="alert" className="text-destructive">
          <MarkerIcon>
            <AlertCircle />
          </MarkerIcon>
          <MarkerContent>{action.errorMessage}</MarkerContent>
        </Marker>
      )}

      {(pending || approving) && (
        <div className="flex gap-2">
          <Button size="sm" variant={destructive ? "destructive" : "default"} disabled={approving} onClick={onConfirm}>
            {approving && <Spinner />}
            {confirmLabel}
          </Button>
          <Button size="sm" variant="outline" disabled={approving} onClick={onReject}>
            {rejectLabel}
          </Button>
        </div>
      )}

      {action.status === "approved" && (
        <Marker>
          <MarkerIcon>
            <CheckCircle2 className="text-primary" />
          </MarkerIcon>
          <MarkerContent>
            {approvedText ?? action.resultMessage ?? "Hecho."}
            {approvedExtra}
          </MarkerContent>
        </Marker>
      )}
      {action.status === "rejected" && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>Descartamos la propuesta. No hicimos ningún cambio.</MarkerContent>
        </Marker>
      )}
      {action.status === "expired" && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>Esta propuesta venció. Pídesela de nuevo a IA de Lenio.</MarkerContent>
        </Marker>
      )}
      {action.status === "failed" && !action.errorMessage && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>No pudimos completarla.</MarkerContent>
        </Marker>
      )}
    </div>
  )
}
