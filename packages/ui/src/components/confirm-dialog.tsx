"use client"

import * as React from "react"
import { Loader2, TriangleAlert } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  /** Aviso dentro del diálogo, para lo que no se puede deshacer o lo que se pierde. Siempre es un Alert. */
  warning?: { title: string; description?: React.ReactNode }
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  isPending?: boolean
  onConfirm: () => void | Promise<void>
}

/**
 * Único diálogo de confirmación de Lenio, para eliminar, archivar, vaciar y similares. Usa el diálogo estándar:
 * título y texto normales, pie estándar y botones de tamaño normal. Lo que se pierde o no se puede deshacer va en `warning` (Alert), no en el texto.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  warning,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default",
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md" showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        {warning && (
          <Alert variant={variant === "destructive" ? "destructive" : "default"}>
            <TriangleAlert />
            <AlertTitle>{warning.title}</AlertTitle>
            {warning.description && <AlertDescription>{warning.description}</AlertDescription>}
          </Alert>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant === "destructive" ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
