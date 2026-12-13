"use client"

import React from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { AlertTriangle, Loader2 } from "lucide-react"
import { Team } from "@/types/team"
import { useDeleteTeam } from "@/hooks/teams/use-teams"

interface DeleteTeamModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    team: Team | null
}

export function DeleteTeamModal({
    open,
    onOpenChange,
    team,
}: DeleteTeamModalProps) {
    const deleteMutation = useDeleteTeam()

    if (!team) return null

    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(team.publicId)
            onOpenChange(false)
        } catch {
            // Error manejado en el hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white border border-border shadow-xl">
                <DialogHeader>
                    <div className="flex items-center gap-2 text-rose-600 mb-1">
                        <div className="size-8 rounded-full bg-rose-100 flex items-center justify-center">
                            <AlertTriangle className="size-4" />
                        </div>
                        <DialogTitle className="text-base font-semibold">
                            ¿Eliminar equipo?
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                        Estás a punto de eliminar el equipo{" "}
                        <span className="font-semibold text-foreground">&quot;{team.name}&quot;</span>. Los{" "}
                        {team.membersCount} colaboradores asociados perderán su asignación a este grupo de trabajo. Esta acción no se puede deshacer.
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2 pt-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={deleteMutation.isPending}
                        className="text-xs"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                        className="text-xs gap-1.5"
                    >
                        {deleteMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
                        <span>Eliminar Equipo</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
