"use client"

import * as React from "react"
import { Check, Copy, Loader2 } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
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
  /** Para lo que no se puede deshacer: la persona debe escribir este texto (con botón para copiarlo) antes de poder confirmar. */
  confirmText?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "default" | "destructive"
  isPending?: boolean
  onConfirm: () => void | Promise<void>
  /** Un dato opcional que acompaña la confirmación, por ejemplo el motivo. */
  children?: React.ReactNode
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
  confirmText,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default",
  isPending = false,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const destructive = variant === "destructive"
  const label = tag ?? (destructive ? "Eliminar" : undefined)
  const [typed, setTyped] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const confirmed = !confirmText || typed.trim().toLowerCase() === confirmText.trim().toLowerCase()

  // Al abrir de nuevo, el campo empieza vacío
  React.useEffect(() => {
    if (open) {
      setTyped("")
      setCopied(false)
    }
  }, [open])

  const copy = async () => {
    if (!confirmText) return
    await navigator.clipboard.writeText(confirmText)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const submit = () => {
    if (confirmed && !isPending) void onConfirm()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md" showCloseButton={!isPending}
        // El foco nunca empieza en la acción que borra: un Enter de más no debe eliminar nada
        onOpenAutoFocus={(e) => {
          const target = inputRef.current ?? cancelRef.current
          if (!target) return
          e.preventDefault()
          target.focus()
        }}
      >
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

        {children && <div className="px-2">{children}</div>}

        {confirmText && (
          <div className="space-y-2 px-2">
            <p className="text-sm text-muted-foreground">Para confirmar, escribe</p>
            {/* Completo, en las líneas que haga falta: no se puede escribir lo que no se ve */}
            <div className="flex items-center justify-between gap-2 rounded-md bg-muted py-1 pr-1 pl-3 text-sm">
              <span className="min-w-0 font-medium break-words text-foreground">{confirmText}</span>
              <Button type="button" variant="ghost" size="icon-sm" className="shrink-0" onClick={copy} aria-label="Copiar el texto" title="Copiar">
                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
              </Button>
            </div>
            <Input
              ref={inputRef}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              disabled={isPending}
              autoComplete="off"
              aria-label="Escribe el texto para confirmar"
            />
          </div>
        )}

        {destructive ? (
          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              disabled={isPending || !confirmed}
              onClick={submit}
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {confirmLabel}
            </Button>
            <Button ref={cancelRef} type="button" onClick={() => onOpenChange(false)} disabled={isPending}>
              {cancelLabel}
            </Button>
          </DialogFooter>
        ) : (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              {cancelLabel}
            </Button>
            <Button type="button" onClick={submit} disabled={isPending || !confirmed}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              {confirmLabel}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
