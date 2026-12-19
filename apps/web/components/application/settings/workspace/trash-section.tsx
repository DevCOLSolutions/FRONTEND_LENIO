"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { useWorkspaceStore } from "@/store/workspace-store"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { getApiErrorMessage } from "@/lib/api/translator"
import { TRASH_KIND_META, restoreNote } from "@/lib/trash"
import { usePurgeTrashItem, useRestoreTrashItem, useWorkspaceTrash } from "@/hooks/trash/use-workspace-trash"
import type { TrashItem } from "@/types/trash"
import { PurgeTrashDialog } from "./purge-trash-dialog"
import { SettingsBlock, SettingsGroup } from "./settings-block"
import { TrashList, trashKey } from "./trash-list"

/** Papelera general del espacio: lo eliminado se conserva unos días y desde aquí se recupera o se borra para siempre. */
export function TrashSection() {
    const role = useWorkspaceStore((s) => s.active?.myRole)
    const allowed = canManageAcademicYears(role)
    const { data, isLoading, error } = useWorkspaceTrash(allowed)
    const restore = useRestoreTrashItem()
    const purge = usePurgeTrashItem()
    const [purging, setPurging] = useState<TrashItem | null>(null)
    const [busyKey, setBusyKey] = useState<string>()

    const handleRestore = async (item: TrashItem) => {
        setBusyKey(trashKey(item))
        try {
            await restore.mutateAsync(item)
            sileo.success({ title: `«${item.name}» restaurado`, description: restoreNote(item.kind) })
        } catch (err) {
            sileo.error({ title: `No se pudo restaurar ${TRASH_KIND_META[item.kind].label.toLowerCase()}`, description: getApiErrorMessage(err) })
        } finally {
            setBusyKey(undefined)
        }
    }

    const handlePurge = async () => {
        if (!purging) return
        const item = purging
        setBusyKey(trashKey(item))
        try {
            await purge.mutateAsync(item)
            sileo.success({ title: `«${item.name}» eliminado para siempre` })
            setPurging(null)
        } catch (err) {
            sileo.error({ title: "No se pudo eliminar", description: getApiErrorMessage(err) })
        } finally {
            setBusyKey(undefined)
        }
    }

    return (
        <SettingsGroup>
            <SettingsBlock title="Papelera" description="Lo que eliminas se conserva unos días antes de borrarse para siempre. Cada elemento muestra cuánto tiempo le queda.">
                {allowed ? (
                    <TrashList
                        items={data ?? []}
                        isLoading={isLoading}
                        errorMessage={error ? getApiErrorMessage(error, "No pudimos cargar la papelera. Intenta de nuevo.") : undefined}
                        busyKey={busyKey}
                        onRestore={handleRestore}
                        onPurge={setPurging}
                    />
                ) : (
                    <p className="rounded-lg border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
                        Solo el propietario o un administrador del espacio puede ver la papelera.
                    </p>
                )}
            </SettingsBlock>
            <PurgeTrashDialog item={purging} onOpenChange={(open) => !open && setPurging(null)} onConfirm={handlePurge} isPending={purge.isPending} />
        </SettingsGroup>
    )
}
