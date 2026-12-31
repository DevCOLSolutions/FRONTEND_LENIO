"use client"

import { useState } from "react"
import { FavoriteMenuItem } from "@/components/application/favorites/favorite-menu-item"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
    Archive,
    ArrowUpRight,
    CheckSquare,
    Ellipsis,
    ArchiveRestore,
    Pencil,
    Trash2,
    Users,
    Users2,
} from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { Clase } from "@/types/classes"
import { lenioPalette } from "@/lib/palette"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { getApiErrorMessage } from "@/lib/api/translator"
import { classNotices } from "@/lib/class-notices"
import { useDeleteClass, useUnarchiveClass } from "@/hooks/classes/use-delete-class"
import { WorkspaceIcon } from "../workspace/workspace-icons"
import type { ClassesView } from "@/store/classes-view-store"

interface ClaseRowDetailsProps {
    clase: Clase
    view?: ClassesView
}

/** Una clase en «Clases», como tarjeta o como fila: toda ella abre la clase y el menú de tres puntos da acceso rápido. */
export default function ClassRowDetails({ clase, view = "list" }: ClaseRowDetailsProps) {
    const params = useParams<{ nanoId: string }>()
    const router = useRouter()
    const deleteClass = useDeleteClass()
    const unarchiveClass = useUnarchiveClass()
    const [confirmOpen, setConfirmOpen] = useState(false)

    const workspaceId = params?.nanoId || clase.workspaceId
    const claseId = clase.nanoId || clase.id
    const href = `/w/${workspaceId}/classes/${claseId}`
    const color = lenioPalette.find((c) => c.id === clase.paletteId || c.hex === clase.colorHex)
    const bgColor = color?.hex ?? clase.colorHex ?? lenioPalette[0]?.hex
    const isActive = clase.estado === "activa"
    const isConsulting = clase.canEdit === false
    const students = clase.cantidadEstudiantes ?? 0
    const noTeacher = useIsInstitutionalWorkspace() && !clase.teacherId && <Badge variant="outline">Sin docente</Badge>

    async function handleDelete() {
        try {
            await deleteClass.mutateAsync(clase.id || clase.nanoId)
            setConfirmOpen(false)
            classNotices.deleted(clase.nombre)
        } catch (err) {
            setConfirmOpen(false)
            classNotices.deleteFailed(getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
        }
    }

    async function handleRestore() {
        try {
            await unarchiveClass.mutateAsync(clase.id || clase.nanoId)
            classNotices.restored(clase.nombre)
        } catch (err) {
            classNotices.restoreFailed(getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
        }
    }

    const menu = (
    <div onClick={(e) => e.stopPropagation()} className="shrink-0">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    className="size-10 text-muted-foreground"
                    aria-label={`Más opciones de ${clase.nombre}`}
                    title="Más opciones"
                >
                    <Ellipsis className="size-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => router.push(href)}>
                    <ArrowUpRight className="size-4" />
                    Abrir clase
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={() => router.push(`${href}/students`)}
                >
                    <Users className="size-4" />
                    Ver estudiantes
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={() => router.push(`${href}/attendance`)}
                >
                    <CheckSquare className="size-4" />
                    {isConsulting ? "Ver asistencia" : "Tomar asistencia"}
                </DropdownMenuItem>
                <FavoriteMenuItem type="class" targetPublicId={clase.nanoId || clase.id} name={clase.nombre} />
                {!isConsulting && <>
                <DropdownMenuSeparator />
                {!isActive && (
                    <DropdownMenuItem onSelect={handleRestore} disabled={unarchiveClass.isPending}>
                        <ArchiveRestore className="size-4" />
                        Restaurar clase
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem
                    onSelect={() => router.push(`${href}/settings`)}
                >
                    <Pencil className="size-4" />
                    Editar clase
                </DropdownMenuItem>
                <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setConfirmOpen(true)}
                >
                    <Trash2 className="size-4" />
                    Eliminar clase
                </DropdownMenuItem>
                </>}
            </DropdownMenuContent>
        </DropdownMenu>
    </div>
    )

    const studentsLabel = students === 0 ? "Sin estudiantes" : students === 1 ? "1 estudiante" : `${students} estudiantes`

    const icon = (
        <span
            className="flex size-12 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: bgColor }}
            aria-hidden="true"
        >
            <WorkspaceIcon iconId={clase.iconId} size={22} />
        </span>
    )

    const card = (
        <li
            onClick={() => router.push(href)}
            className={cn(
                "flex cursor-pointer flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-muted/30",
                !isActive && "opacity-80"
            )}
        >
            <div className="flex items-start justify-between">
                {icon}
                <div className="-mt-1 -mr-1">{menu}</div>
            </div>
            <Link
                href={href}
                prefetch
                onClick={(e) => e.stopPropagation()}
                className="min-w-0 flex-1 space-y-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <span className="line-clamp-2 text-base font-medium text-foreground">{clase.nombre}</span>
                <span className="block truncate text-sm text-muted-foreground">{[clase.area, clase.grado, clase.lugar].filter(Boolean).join(" · ")}</span>
            </Link>
            <div className="flex min-h-9 items-center justify-between gap-2 border-t border-border pt-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                    <Users2 className="size-4" aria-hidden="true" />
                    {studentsLabel}
                </span>
                {isActive && noTeacher}
                {!isActive && (
                    <Badge variant="secondary">
                        <Archive className="size-3" aria-hidden="true" />
                        Archivada
                    </Badge>
                )}
            </div>
        </li>
    )

    const row = (
        <li
            onClick={() => router.push(href)}
            className={cn(
                "flex cursor-pointer items-center gap-4 p-5 transition-colors hover:bg-muted/40",
                !isActive && "opacity-80"
            )}
        >
            <Link
                href={href}
                prefetch
                onClick={(e) => e.stopPropagation()}
                className="flex min-w-0 flex-1 items-center gap-5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {icon}
                <span className="min-w-0">
                    <span className="block truncate text-base font-medium text-foreground">{clase.nombre}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                        {[clase.area, clase.grado, clase.año ? String(clase.año) : null, clase.lugar]
                            .filter(Boolean)
                            .join(" · ")}
                    </span>
                </span>
            </Link>

            <div className="flex shrink-0 items-center gap-x-5">
                <span className="hidden items-center gap-1.5 text-sm text-muted-foreground @xl:inline-flex">
                    <Users2 className="size-4" aria-hidden="true" />
                    {studentsLabel}
                </span>
                {noTeacher}
                <Badge variant={isActive ? "success" : "secondary"}>{isActive ? "Activa" : "Archivada"}</Badge>
            </div>

            {menu}
        </li>
    )

    return (
        <>
        {view === "grid" ? card : row}
        <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="¿Eliminar tu clase?"
            description={
                <>
                    <span className="font-medium text-foreground">{clase.nombre}</span> pasa a la papelera del espacio con sus actividades, notas y asistencia. El propietario del espacio la puede recuperar durante 30 días; después se borra para siempre.
                </>
            }
            tag="Eliminar clase"
            confirmLabel="Eliminar clase"
            confirmText={clase.nombre}
            variant="destructive"
            isPending={deleteClass.isPending}
            onConfirm={handleDelete}
        />
        </>
    )
}
