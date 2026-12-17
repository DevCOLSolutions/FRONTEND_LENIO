"use client"

import { useState } from "react"
import { Check, GraduationCap, Pencil, TriangleAlert } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { DEFAULT_CLASS_ICON_ID } from "@/lib/icon-catalog/emoji-catalog"
import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"
import { lenioPalette } from "@/lib/palette"
import type { AiActionOverrides, AiClassCard, AiClassOverrides, AiPendingActionView } from "@/types/ai"
import { AiActionFooter } from "./ai-action-footer"

type Decision = "confirm" | "reject"

const NAME_MAX = 100

const paletteById = (id: string) => lenioPalette.find((c) => c.id === id) ?? lenioPalette[0]!

interface Props {
  action: AiPendingActionView
  onResolve: (action: AiPendingActionView, decision: Decision, overrides?: AiActionOverrides) => void
}

/** Propuesta de crear una clase: carátula con el color y el icono de la asignatura, que la persona puede ajustar antes de aprobar. */
export function ClassActionCard({ action, onResolve }: Props) {
  const card = action.card as AiClassCard
  const data = card.class

  const initialIcon = data.iconId ?? suggestClassEmojiId(data.subject.name) ?? DEFAULT_CLASS_ICON_ID
  const [name, setName] = useState(data.name)
  const [colorId, setColorId] = useState(data.colorId)
  const [iconId, setIconId] = useState(initialIcon)
  const [editing, setEditing] = useState(false)

  const open = action.status === "pending" || action.status === "approving"
  const color = paletteById(colorId)
  const trimmed = name.trim()
  const evaluationText = data.evaluation
    ? [
        data.evaluation.name,
        data.evaluation.min !== undefined && data.evaluation.max !== undefined ? `${data.evaluation.min} a ${data.evaluation.max}` : null,
        data.evaluation.passing !== undefined ? `aprueba con ${data.evaluation.passing}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : ""
  const nameInvalid = trimmed.length === 0 || trimmed.length > NAME_MAX

  /** Solo se envía lo que la persona cambió. */
  function buildOverrides(): AiClassOverrides | undefined {
    const overrides: AiClassOverrides = {}
    if (trimmed !== data.name) overrides.name = trimmed
    if (colorId !== data.colorId) overrides.colorId = colorId
    if (iconId !== initialIcon || (!data.iconId && iconId)) overrides.iconId = iconId
    return Object.keys(overrides).length > 0 ? overrides : undefined
  }

  const dimmed = action.status === "rejected" || action.status === "expired"

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-lg border border-border bg-card text-sm">
      <div className={cn("flex flex-col gap-3 p-4", dimmed && "opacity-70")} style={{ backgroundColor: color.hex, color: color.text }}>
        <div className="flex items-center justify-between gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="size-4" aria-hidden />
            Nueva clase
          </span>
          <span className="rounded-full border border-current/40 px-2 py-0.5">{data.courseIdentifier ? `Curso ${data.courseIdentifier}` : "Sin curso"}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-background/95 text-foreground">
            <WorkspaceIcon iconId={iconId} size={32} />
          </div>
          <p className="min-w-0 text-base font-semibold wrap-break-word">{trimmed || "Sin nombre"}</p>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 px-4 py-3">
        <Fact label="Área" value={data.area.name} isNew={data.area.isNew} />
        <Fact label="Asignatura" value={data.subject.name} isNew={data.subject.isNew} />
        <Fact label="Grado" value={data.grade.name} />
        <Fact label="Año" value={String(data.academicYear)} />
        <div className="col-span-2 min-w-0">
          <dt className="text-xs text-muted-foreground">Periodos</dt>
          <dd className="truncate text-foreground" title={data.periods?.label ?? "Los del espacio"}>{data.periods?.label ?? "Los del espacio"}</dd>
        </div>
        {data.evaluation && (
          <div className="col-span-3 min-w-0">
            <dt className="text-xs text-muted-foreground">Escala de valoración</dt>
            <dd className="truncate text-foreground" title={evaluationText}>
              {evaluationText}
            </dd>
          </div>
        )}
      </dl>

      {card.conflict && (
        <div className="flex items-start gap-2 border-t border-border bg-muted/40 px-4 py-2.5 text-muted-foreground">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="min-w-0">
            Ya tienes <span className="font-medium text-foreground">{card.conflict.name}</span>
            {card.conflict.academicYear ? ` en ${card.conflict.academicYear}` : ""}. Si apruebas, creamos otra igual.
          </p>
        </div>
      )}

      {data.pending && data.pending.length > 0 && (
        <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <p>Después puedes agregar: {data.pending.join(", ").toLowerCase()}.</p>
        </div>
      )}

      {open && (
        <div className="border-t border-border px-3 py-2">
          <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" aria-expanded={editing} onClick={() => setEditing((v) => !v)} disabled={action.status === "approving"}>
            <Pencil className="size-3.5" />
            {editing ? "Listo" : "Personalizar"}
          </Button>
          {editing && (
            <div className="mt-2 flex flex-col gap-4 px-1 pb-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`class-name-${action.actionId}`}>Nombre</Label>
                <Input id={`class-name-${action.actionId}`} value={name} maxLength={NAME_MAX + 20} aria-invalid={nameInvalid} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Color</span>
                <div role="radiogroup" aria-label="Color de la clase" className="flex flex-wrap gap-2">
                  {lenioPalette.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={c.id === colorId}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => setColorId(c.id)}
                      style={{ backgroundColor: c.hex, color: c.text }}
                      className={cn("flex size-7 items-center justify-center rounded-full border border-border outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50", c.id === colorId && "ring-2 ring-foreground ring-offset-2 ring-offset-card")}
                    >
                      {c.id === colorId && <Check className="size-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Icono</span>
                <IconPicker kind="class" value={iconId} onChange={setIconId} />
              </div>
            </div>
          )}
        </div>
      )}

      <AiActionFooter
        action={action}
        approvedText="Aprobada"
        confirmLabel="Crear clase"
        rejectLabel="Descartar"
        onConfirm={() => {
          if (nameInvalid) {
            setEditing(true)
            return
          }
          onResolve(action, "confirm", buildOverrides())
        }}
        onReject={() => onResolve(action, "reject")}
      />
    </div>
  )
}

function Fact({ label, value, isNew }: { label: string; value: string; isNew?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex items-center gap-1 text-foreground">
        <span className="truncate" title={value}>
          {value}
        </span>
        {isNew && (
          <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10px]">
            Nueva
          </Badge>
        )}
      </dd>
    </div>
  )
}
