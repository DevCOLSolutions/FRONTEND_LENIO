"use client"

import { useState } from "react"
import { Archive, ArchiveRestore, CheckCircle2, Lock, MoreHorizontal, Pencil, RotateCcw, Trash2, type LucideIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { EditAcademicYearDialog } from "@/components/application/academic/academic-years/edit-academic-year-dialog"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useAcademicYearActions } from "@/hooks/academic/use-academic-year-actions"
import { canManageAcademicYears, yearActions, type YearActionId } from "@/lib/academic/year-actions"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { AcademicYear } from "@/types/academic-year"
import { DeleteYearDialog } from "./delete-year-dialog"

const LABELS: Record<YearActionId, { label: string; icon: LucideIcon }> = {
    edit: { label: "Editar año escolar", icon: Pencil },
    activate: { label: "Iniciar año escolar", icon: CheckCircle2 },
    close: { label: "Cerrar año escolar", icon: Lock },
    revertToPlanning: { label: "Regresar a planeación", icon: RotateCcw },
    archive: { label: "Archivar", icon: Archive },
    unarchive: { label: "Desarchivar", icon: ArchiveRestore },
    delete: { label: "Eliminar", icon: Trash2 },
}

interface YearActionsMenuProps {
    year: AcademicYear
    /** Se llama cuando el año se eliminó, por ejemplo para salir de su detalle. */
    onDeleted?: () => void
}

/** Menú de acciones de un año escolar. Solo lo ve quien administra el espacio. */
export function YearActionsMenu({ year, onDeleted }: YearActionsMenuProps) {
    const role = useWorkspaceStore((s) => s.active?.myRole)
    const { updateYear, years } = useAcademicYears()
    const { run, pendingAction } = useAcademicYearActions()
    const [editing, setEditing] = useState(false)
    const [deleting, setDeleting] = useState(false)

    if (!canManageAcademicYears(role)) return null

    const otherActiveYear = years.find((y) => y.id !== year.id && (y.isCurrentActive || y.status === "active"))
    const actions = yearActions(year, otherActiveYear?.name)
    const choose = (id: YearActionId) => {
        if (id === "edit") setEditing(true)
        else if (id === "delete") setDeleting(true)
        else void run(id, year)
    }

    // Un solo contenedor que frena los clics: los diálogos viven en un portal, pero sus eventos suben hasta la fila de la tabla.
    return (
        <div onClick={(e) => e.stopPropagation()}>
            <div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-10 text-muted-foreground" aria-label={`Acciones de ${year.name}`} title="Acciones" disabled={pendingAction !== null}>
                            <MoreHorizontal className="size-5" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                        {actions.map((action) => {
                            const { label, icon: Icon } = LABELS[action.id]
                            const isDelete = action.id === "delete"
                            return (
                                <div key={action.id}>
                                    {isDelete && <DropdownMenuSeparator />}
                                    <DropdownMenuItem
                                        disabled={!action.enabled}
                                        variant={isDelete ? "destructive" : undefined}
                                        onSelect={() => choose(action.id)}
                                        title={action.reason}
                                    >
                                        <Icon />
                                        {label}
                                    </DropdownMenuItem>
                                    {!action.enabled && action.reason && <p className="px-2 pb-1.5 text-xs text-muted-foreground">{action.reason}</p>}
                                </div>
                            )
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <EditAcademicYearDialog
                year={editing ? year : null}
                open={editing}
                onOpenChange={setEditing}
                onUpdate={async (id, payload) => {
                    await updateYear(id, payload)
                }}
            />
            <DeleteYearDialog
                open={deleting}
                onOpenChange={setDeleting}
                name={year.name}
                isPending={pendingAction === "delete"}
                onConfirm={async () => {
                    if (await run("delete", year)) {
                        setDeleting(false)
                        onDeleted?.()
                    }
                }}
            />
        </div>
    )
}
