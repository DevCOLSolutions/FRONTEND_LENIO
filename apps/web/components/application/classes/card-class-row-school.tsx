"use client"

import { Button } from "@workspace/ui/components/button";
import { Clase } from "@/types/classes";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu";
import { BookOpen, Ellipsis, EllipsisIcon, EyeIcon, Users, Users2 } from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";
import { TableCell, TableRow } from "@workspace/ui/components/table";
import { lenioPalette } from "@/lib/palette";
import { WorkspaceIcon } from "../workspace/workspace-icons";
import { useRouter } from "next/navigation";


interface ClaseRowDetailsProps {
    clase: Clase
}

export default function ClassRowDetails({ clase }: ClaseRowDetailsProps) {
    const router = useRouter()
    const color = lenioPalette.find(c => c.id === clase.paletteId)

    return (
        <TableRow>
            <TableCell className="font-medium px-8  ">
                <div className="flex items-center gap-3 ">
                    {/* Emoji con fondo de paleta */}
                    <div
                        className="size-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105"
                        style={{ backgroundColor: `${color?.hex}` }}
                    >
                        <div className="bg-white/80 dark:bg-zinc-950/90 rounded-lg w-9 h-9 flex items-center justify-center text-xl">
                            <WorkspaceIcon iconId={clase.iconId} size={20} />
                        </div>
                    </div>

                    {/* Info */}
                    <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{clase.nombre}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {clase.area} {clase.lugar ? ` • ${clase.lugar}` : ""}
                        </p>
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-center text-muted-foreground">
                {clase.grado}
            </TableCell>
            <TableCell className="">
                <div className="flex items-center justify-center gap-1 text-muted-foreground"> <Users2 className="size-4" /> {clase.cantidadEstudiantes ?? 0} </div>
            </TableCell>

            <TableCell className="text-center text-muted-foreground">
                {clase.estado === "activa" ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Activa
                    </span>
                ) : (
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                        Archivada
                    </span>
                )}

            </TableCell>
            <TableCell className="">
                <div className="flex justify-end ">
                    <Button variant="outline"
                        onClick={() => router.push(`/w/${clase.workspaceId}/classes/${clase.nanoId}`)}>
                        Abrir clase
                    </Button>

                    <Button variant="ghost">
                        <Ellipsis />
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    )
}