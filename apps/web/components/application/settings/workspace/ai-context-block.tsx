"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import {
  useAiConsent,
  useAiContextPreview,
  useAiUserContext,
  useCopyAiUserContext,
  useDeleteAiUserContext,
  useSaveAiUserContext,
} from "@/hooks/ai/use-ai-queries"
import { countWords, totalWords, USER_CONTEXT_FIELDS } from "@/lib/ai/user-context"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { AiUserContextFields } from "@/types/ai"
import { SettingsCard } from "./settings-block"
import { SaveStatus, savedNow, type SaveState } from "./save-status"

const FALLBACK_LIMITS = { maxWordsPerField: 150, maxWordsTotal: 400 }

/** Lo que IA de Lenio sabe de ti en este espacio (lo arma el servidor) y lo que tú le cuentas para que te responda mejor. */
export function AiContextBlock({ workspaceId }: { workspaceId: string }) {
  const { data: consent } = useAiConsent()
  const { data: saved, isLoading, isError } = useAiUserContext(workspaceId)
  const usesWork = consent?.effectiveLevel === "WorkContext"
  const preview = useAiContextPreview(workspaceId, usesWork)

  if (isLoading) return <p className="text-sm text-muted-foreground">Cargando…</p>
  if (isError || !saved) return <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">No pudimos cargar tu contexto por ahora.</p>

  return (
    <div className="space-y-4">
      {!usesWork && (
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Ahora IA de Lenio usa solo lo básico, así que no usa nada de esto. Puedes activarlo en{" "}
          <Link href={`/w/${workspaceId}/settings/privacy`} className="text-primary underline underline-offset-4">
            Privacidad
          </Link>
          .
        </p>
      )}

      {usesWork && (
        <SettingsCard title="Lo que IA de Lenio sabe de ti ahora">
          {preview.isLoading ? (
            <p className="text-sm text-muted-foreground">Cargando…</p>
          ) : preview.isError || !preview.data ? (
            <p className="text-sm text-muted-foreground">No pudimos cargar el detalle.</p>
          ) : preview.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Por ahora no se envía nada adicional.</p>
          ) : (
            <dl className="space-y-1.5 text-sm">
              {preview.data.items.map((item) => (
                <div key={item.label} className="flex gap-3">
                  <dt className="w-44 shrink-0 text-muted-foreground">{item.label}</dt>
                  <dd className="min-w-0 whitespace-pre-line text-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </SettingsCard>
      )}

      {/* La clave reinicia el formulario cuando el servidor devuelve otro contexto (al copiar, borrar o cambiar de espacio). */}
      <ContextForm key={`${workspaceId}:${saved.updatedAtUtc ?? "vacio"}`} workspaceId={workspaceId} saved={saved} />
    </div>
  )
}

function ContextForm({ workspaceId, saved }: { workspaceId: string; saved: NonNullable<ReturnType<typeof useAiUserContext>["data"]> }) {
  const limits = saved.limits ?? FALLBACK_LIMITS
  const unavailable = Boolean(saved.unavailableReason)
  const initial = useMemo<AiUserContextFields>(
    () => ({
      responseStyle: saved.responseStyle ?? "",
      practice: saved.practice ?? "",
      pedagogicalPreferences: saved.pedagogicalPreferences ?? "",
      fixedInstructions: saved.fixedInstructions ?? "",
    }),
    [saved]
  )
  const [fields, setFields] = useState<AiUserContextFields>(initial)
  const [status, setStatus] = useState<SaveState>({ state: "idle" })
  const [confirm, setConfirm] = useState<"delete" | "copy" | null>(null)
  const [source, setSource] = useState<string>("")

  const save = useSaveAiUserContext(workspaceId)
  const remove = useDeleteAiUserContext(workspaceId)
  const copy = useCopyAiUserContext(workspaceId)

  const workspaces = useWorkspaceStore((s) => s.all)
  // Solo se copia desde otros espacios personales tuyos: en los institucionales todavía no hay IA.
  const sources = workspaces.filter((w) => w.nanoId !== workspaceId && w.type?.toLowerCase() !== "institutional")

  const total = totalWords(fields)
  const overField = USER_CONTEXT_FIELDS.some((f) => countWords(fields[f.key]) > limits.maxWordsPerField)
  const overTotal = total > limits.maxWordsTotal
  const dirty = USER_CONTEXT_FIELDS.some((f) => fields[f.key] !== initial[f.key])
  const hasText = USER_CONTEXT_FIELDS.some((f) => initial[f.key].trim() !== "")
  const busy = save.isPending || remove.isPending || copy.isPending

  async function onSave() {
    setStatus({ state: "saving" })
    try {
      await save.mutateAsync(fields)
      setStatus(savedNow())
    } catch (err) {
      setStatus({ state: "idle" })
      sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
    }
  }

  async function onConfirm() {
    try {
      if (confirm === "delete") {
        await remove.mutateAsync()
        sileo.success({ title: "Borramos tu contexto", duration: 3000 })
      } else if (source) {
        await copy.mutateAsync(source)
        sileo.success({ title: "Copiamos tu contexto", duration: 3000 })
      }
      setConfirm(null)
    } catch (err) {
      sileo.error({ title: "No se pudo completar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
    }
  }

  return (
    <SettingsCard title="Lo que tú le cuentas" status={<SaveStatus status={status} />}>
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">
          Es privado: solo tú lo ves y solo vale en este espacio. No escribas datos personales ni de estudiantes.
        </p>
        {unavailable && <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">Por ahora IA de Lenio no está disponible en este tipo de espacio, así que no se puede guardar contexto.</p>}

        {USER_CONTEXT_FIELDS.map((f) => {
          const words = countWords(fields[f.key])
          const over = words > limits.maxWordsPerField
          return (
            <div key={f.key} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor={`ai-context-${f.key}`}>{f.label}</Label>
                <span className={cn("text-xs tabular-nums text-muted-foreground", over && "text-destructive")}>
                  {words} / {limits.maxWordsPerField}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{f.hint}</p>
              <Textarea
                id={`ai-context-${f.key}`}
                value={fields[f.key]}
                disabled={unavailable || busy}
                placeholder={f.placeholder}
                rows={3}
                onChange={(e) => setFields((prev) => ({ ...prev, [f.key]: e.target.value }))}
                aria-invalid={over}
              />
            </div>
          )
        })}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={cn("text-xs tabular-nums text-muted-foreground", overTotal && "text-destructive")}>
            Total: {total} / {limits.maxWordsTotal} palabras
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {sources.length > 0 && !unavailable && (
              <div className="flex items-center gap-2">
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger className="w-56" aria-label="Copiar desde otro espacio">
                    <SelectValue placeholder="Copiar de otro espacio" />
                  </SelectTrigger>
                  <SelectContent>
                    {sources.map((w) => (
                      <SelectItem key={w.nanoId} value={w.nanoId}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="button" variant="outline" disabled={!source || busy} onClick={() => (hasText || dirty ? setConfirm("copy") : void onConfirmCopy())}>
                  Copiar
                </Button>
              </div>
            )}
            <Button type="button" variant="outline" disabled={!hasText || busy || unavailable} onClick={() => setConfirm("delete")}>
              Borrar mi contexto
            </Button>
            <Button type="button" disabled={!dirty || overField || overTotal || busy || unavailable} onClick={onSave}>
              {save.isPending && <Loader2 className="size-4 animate-spin" />}
              Guardar
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm === "delete" ? "¿Borrar tu contexto?" : "¿Reemplazar tu contexto?"}
        description={confirm === "delete" ? "Se borra lo que escribiste para este espacio. No se puede deshacer." : "Lo que escribiste en este espacio se reemplaza por lo del espacio que elegiste."}
        confirmLabel={confirm === "delete" ? "Borrar" : "Reemplazar"}
        variant={confirm === "delete" ? "destructive" : "default"}
        isPending={remove.isPending || copy.isPending}
        onConfirm={onConfirm}
      />
    </SettingsCard>
  )

  async function onConfirmCopy() {
    if (!source) return
    try {
      await copy.mutateAsync(source)
      sileo.success({ title: "Copiamos tu contexto", duration: 3000 })
    } catch (err) {
      sileo.error({ title: "No se pudo copiar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
    }
  }
}

