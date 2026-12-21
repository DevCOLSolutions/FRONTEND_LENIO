"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"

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
  /** Etiqueta de arriba que dice de qué se trata, por ejemplo «Eliminar año escolar». Si no se indica, las acciones destructivas dicen «Eliminar». */
  tag?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  isPending?: boolean
  onConfirm: () => void | Promise<void>
}

/**
 * Único diálogo de confirmación de Lenio (eliminar, archivar, vaciar y similares): sin difuminado, con una etiqueta que dice
 * de qué se trata, título y texto cercanos, y la acción segura (Cancelar) como botón principal. En las destructivas, la acción
 * va a la izquierda en rojo suave. Lo que se pierde o no se puede deshacer se dice en el texto, no con avisos dentro del diálogo.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  tag,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default",
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const destructive = variant === "destructive"
  const label = tag ?? (destructive ? "Eliminar" : undefined)

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md" showCloseButton={!isPending}>
        <DialogHeader className="space-y-2 px-2 pt-2 text-left">
          {label && (
            <span
              className={
                destructive
                  ? "w-fit rounded-full bg-destructive-subtle px-2.5 py-0.5 text-xs font-medium text-destructive"
                  : "w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              }
            >
              {label}
            </span>
          )}
          <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">{description}</DialogDescription>
          )}
        </DialogHeader>

        {destructive ? (
          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={isPending}
              onClick={onConfirm}
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {confirmLabel}
            </Button>
            <Button type="button" onClick={() => onOpenChange(false)} disabled={isPending}>
              {cancelLabel}
            </Button>
          </DialogFooter>
        ) : (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {cancelLabel}
            </Button>
            <Button type="button" onClick={onConfirm} disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {confirmLabel}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
