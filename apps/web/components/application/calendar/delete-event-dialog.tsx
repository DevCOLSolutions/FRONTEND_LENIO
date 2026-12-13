"use client"

import React from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { useDeleteCalendarEvent } from "@/hooks/agenda/use-calendar-events"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Trash2 } from "lucide-react"

export const DeleteEventDialog: React.FC = () => {
  const { isDeleteOpen, setIsDeleteOpen, deletingEventId } = useCalendarContext()
  const deleteMutation = useDeleteCalendarEvent()

  const handleConfirm = async () => {
    if (!deletingEventId) return
    try {
      await deleteMutation.mutateAsync(deletingEventId)
      setIsDeleteOpen(false)
    } catch {
      // Handled in mutation
    }
  }

  const isPending = deleteMutation.isPending

  return (
    <Dialog open={isDeleteOpen} onOpenChange={(open) => !open && setIsDeleteOpen(false)}>
      <DialogContent className="sm:max-w-md bg-background border border-border shadow-xl">
        <DialogHeader className="gap-2">
          <div className="size-10 rounded-xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400 mb-1">
            <Trash2 className="size-5" />
          </div>
          <DialogTitle className="text-lg text-red-600 dark:text-red-400">
            ¿Eliminar evento de calendario?
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Esta acción eliminará el evento del calendario para ti y todos los asistentes convocados.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4 gap-2">
          <Button
            variant="outline"
            onClick={() => setIsDeleteOpen(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isPending}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isPending ? "Eliminando..." : "Eliminar evento"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
