"use client"

import { useState } from "react"
import { ClipboardCheck, Pencil, TriangleAlert } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { formatScore, isValidPassing, levelRange, levelsWithPassing, levelWeights, parseScore, scaleTypeLabel } from "@/lib/ai/grading-card"
import { lenioPalette } from "@/lib/palette"
import type { AiActionOverrides, AiGradingTemplateCard, AiPendingActionView, AiTemplateOverrides } from "@/types/ai"
import { AiActionFooter } from "./ai-action-footer"

type Decision = "confirm" | "reject"

const NAME_MAX = 100

const paletteById = (id: string) => lenioPalette.find((c) => c.id === id) ?? lenioPalette[0]!

interface Props {
  action: AiPendingActionView
  onResolve: (action: AiPendingActionView, decision: Decision, overrides?: AiActionOverrides) => void
}

/** Propuesta de crear una escala de valoración: la escala dibujada por niveles, con nombre y nota para aprobar ajustables antes de aprobar. */
export function GradingTemplateActionCard({ action, onResolve }: Props) {
  const card = action.card as AiGradingTemplateCard
  const data = card.template
  const decimals = data.decimalPlaces

  const [name, setName] = useState(data.name)
  const [passingText, setPassingText] = useState(formatScore(data.passing, decimals))
  const [editing, setEditing] = useState(false)

  const open = action.status === "pending" || action.status === "approving"
  const trimmed = name.trim()
  const passing = parseScore(passingText)
  const nameInvalid = trimmed.length === 0 || trimmed.length > NAME_MAX
  const passingInvalid = !isValidPassing(passing, data.min, data.max)
  const levels = passingInvalid ? data.levels : levelsWithPassing(data.levels, passing)
  const weights = levelWeights(levels, decimals)
  const dimmed = action.status === "rejected" || action.status === "expired"

  /** Solo se envía lo que la persona cambió. */
  function buildOverrides(): AiTemplateOverrides | undefined {
    const overrides: AiTemplateOverrides = {}
    if (trimmed !== data.name) overrides.name = trimmed
    if (passing !== data.passing) overrides.passing = passing
    return Object.keys(overrides).length > 0 ? overrides : undefined
  }

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-lg border border-border bg-card text-sm">
      <div className={cn("flex flex-col gap-3 p-4", dimmed && "opacity-70")}>
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardCheck className="size-4" aria-hidden />
            Nueva escala de valoración
          </span>
          {data.presetLabel && (
            <Badge variant="secondary" className="px-2 py-0.5 text-[11px]">
              {data.presetLabel}
            </Badge>
          )}
        </div>
        <p className="text-base font-semibold wrap-break-word text-foreground">{trimmed || "Sin nombre"}</p>

        <div className="flex flex-col gap-2">
          <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`Escala de ${formatScore(data.min, decimals)} a ${formatScore(data.max, decimals)}`}>
            {levels.map((level, i) => (
              <span key={level.name} className="h-full first:rounded-l-full last:rounded-r-full" style={{ flexGrow: weights[i], flexBasis: 0, backgroundColor: paletteById(level.colorId).hex }} />
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatScore(data.min, decimals)}</span>
            <span>{formatScore(data.max, decimals)}</span>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-3 border-t border-border px-4 py-3">
        <Fact label="Tipo" value={scaleTypeLabel(data.scaleType)} />
        <Fact label="Escala" value={`${formatScore(data.min, decimals)} a ${formatScore(data.max, decimals)}`} />
        <Fact label="Aprueba con" value={formatScore(passingInvalid ? data.passing : passing, decimals)} />
      </dl>

      <ul className="flex flex-col gap-2 border-t border-border px-4 py-3">
        {levels.map((level) => (
          <li key={level.name} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: paletteById(level.colorId).hex }} aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium text-foreground">{level.name}</span>
            <span className="text-muted-foreground">{levelRange(level, decimals)}</span>
            <span className={cn("w-20 text-right text-xs", level.isPassing ? "text-foreground" : "text-muted-foreground")}>{level.isPassing ? "Aprueba" : "No aprueba"}</span>
          </li>
        ))}
      </ul>

      {data.willBeDefault && (
        <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <p>Será la escala de valoración por defecto de tu espacio.</p>
        </div>
      )}

      {card.conflict && (
        <div className="flex items-start gap-2 border-t border-border bg-muted/40 px-4 py-2.5 text-muted-foreground">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="min-w-0">
            Ya tienes <span className="font-medium text-foreground">{card.conflict.name}</span>. Si apruebas, creamos otro con el mismo nombre.
          </p>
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
                <Label htmlFor={`tpl-name-${action.actionId}`}>Nombre</Label>
                <Input id={`tpl-name-${action.actionId}`} value={name} maxLength={NAME_MAX + 20} aria-invalid={nameInvalid} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`tpl-passing-${action.actionId}`}>Nota para aprobar</Label>
                <Input id={`tpl-passing-${action.actionId}`} inputMode="decimal" value={passingText} aria-invalid={passingInvalid} onChange={(e) => setPassingText(e.target.value)} />
                {passingInvalid && (
                  <p role="alert" className="text-xs text-destructive">
                    Escribe un valor entre {formatScore(data.min, decimals)} y {formatScore(data.max, decimals)}.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <AiActionFooter
        action={action}
        approvedText="Aprobada"
        confirmLabel="Crear escala de valoración"
        rejectLabel="Descartar"
        onConfirm={() => {
          if (nameInvalid || passingInvalid) {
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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate text-foreground" title={value}>{value}</dd>
    </div>
  )
}
