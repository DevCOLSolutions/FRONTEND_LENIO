"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"

interface EraseStudentIdentityButtonProps {
    studentId: string
    name: string
    onErased?: () => void
}

/** Borra para siempre los datos personales. Solo lo ve el dueño o un administrador. */
export function EraseStudentIdentityButton({ studentId, name, onErased }: EraseStudentIdentityButtonProps) {
    const queryClient = useQueryClient()
    const role = (useWorkspaceStore((s) => s.active?.myRole) ?? "").toLowerCase()
    const [open, setOpen] = useState(false)
    const erase = useMutation({
        mutationFn: () => apiClient.post(ENDPOINTS.students.eraseIdentity(studentId)),
        onSuccess: () => {
            queryClient.invalidateQueries()
            sileo.success({ title: "Borramos los datos del estudiante" })
            setOpen(false)
            onErased?.()
        },
        onError: (error: Error) => sileo.error({ title: "No pudimos borrar los datos", description: error.message }),
    })

    if (role !== "owner" && role !== "admin") return null

    return (
        <>
            <Button type="button" variant="link" className="h-auto px-0 text-destructive" onClick={() => setOpen(true)}>
                Borrar datos personales
            </Button>
            <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                variant="destructive"
                tag="Estudiantes"
                title={`¿Borrar los datos de ${name}?`}
                description="Borramos su nombre, correo, documento, contactos, datos médicos, observaciones, foto y entregas. Las notas y la asistencia quedan como «Estudiante eliminado». No se puede deshacer."
                confirmText={name}
                confirmLabel="Borrar datos"
                isPending={erase.isPending}
                onConfirm={() => erase.mutate()}
            />
        </>
    )
}
