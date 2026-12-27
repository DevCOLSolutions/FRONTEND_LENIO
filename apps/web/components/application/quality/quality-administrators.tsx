"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useAssignQualityAdministrator, useQualityAdministrators, useRemoveQualityAdministrator } from "@/hooks/quality/use-quality"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import type { QualityPerson } from "@/types/quality"
import { SettingsCard } from "@/components/application/settings/workspace/settings-block"

/** Personas con el cargo de administrador de calidad. El propietario y los administradores del espacio ya pueden, sin cargo. */
export function QualityAdministrators({ canEdit }: { canEdit: boolean }) {
    const administrators = useQualityAdministrators()
    const { data: members = [] } = useWorkspaceMembers()
    const assign = useAssignQualityAdministrator()
    const remove = useRemoveQualityAdministrator()
    const [chosen, setChosen] = useState("")
    const [removing, setRemoving] = useState<QualityPerson | null>(null)

    const list = administrators.data ?? []
    const candidates = members.filter((m) => m.role?.toLowerCase() === "member" && !list.some((a) => a.person.userId === m.userId))

    const handleAssign = async () => {
        try {
            await assign.mutateAsync(chosen)
            setChosen("")
            sileo.success({ title: "Nombramos al administrador de calidad" })
        } catch (err) {
            sileo.error({ title: "No pudimos nombrarlo", description: getApiErrorMessage(err) })
        }
    }

    const handleRemove = async () => {
        if (!removing) return
        try {
            await remove.mutateAsync(removing.userId)
            setRemoving(null)
            sileo.success({ title: "Quitamos el cargo" })
        } catch (err) {
            sileo.error({ title: "No pudimos quitar el cargo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <SettingsCard title="Administradores de calidad">
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                    Manejan los procesos y ven el historial. El propietario y los administradores del espacio ya pueden hacerlo.
                </p>

                {administrators.isError ? (
                    <ErrorState description={getApiErrorMessage(administrators.error)} onRetry={() => administrators.refetch()} />
                ) : administrators.isLoading ? (
                    <Skeleton className="h-12 rounded-lg" />
                ) : (
                    list.length > 0 && (
                        <ul className="divide-y divide-border">
                            {list.map(({ person, startedAtUtc }) => (
                                <li key={person.userId} className="flex items-center justify-between gap-4 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                                        <p className="text-xs text-muted-foreground">Desde el {formatDate(startedAtUtc)}</p>
                                    </div>
                                    {canEdit && (
                                        <Button variant="ghost" size="sm" onClick={() => setRemoving(person)}>
                                            Quitar
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )
                )}

                {canEdit &&
                    (candidates.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            <Select value={chosen} onValueChange={setChosen}>
                                <SelectTrigger className="flex-1" aria-label="Persona">
                                    <SelectValue placeholder="Elige a una persona" />
                                </SelectTrigger>
                                <SelectContent>
                                    {candidates.map((m) => (
                                        <SelectItem key={m.userId} value={m.userId}>
                                            {m.fullName || m.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button variant="outline" onClick={handleAssign} disabled={!chosen || assign.isPending}>
                                Nombrar
                            </Button>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No hay más miembros para nombrar.</p>
                    ))}
            </div>
            <ConfirmDialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
                title={`¿Quitamos el cargo a ${removing?.name ?? ""}?`}
                description="Dejará de manejar Lenio Quality. Conservamos en el historial lo que hizo."
                confirmLabel="Quitar"
                isPending={remove.isPending}
                onConfirm={handleRemove}
            />
        </SettingsCard>
    )
}
