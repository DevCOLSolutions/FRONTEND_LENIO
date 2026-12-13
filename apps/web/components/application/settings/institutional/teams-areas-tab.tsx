"use client"

import React, { useState, useMemo } from "react"
import { useTeams } from "@/hooks/teams/use-teams"
import { Team } from "@/types/team"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    Users,
    Search,
    Plus,
    Pencil,
    Trash2,
    MoreHorizontal,
    Crown,
    User,
    AlertCircle,
} from "lucide-react"
import { CreateEditTeamModal } from "@/components/application/teams/create-edit-team-modal"
import { ManageTeamMembersModal } from "@/components/application/teams/manage-team-members-modal"
import { DeleteTeamModal } from "@/components/application/teams/delete-team-modal"

interface TeamsAreasTabProps {
    wsId?: string
}

export function TeamsAreasTab({ wsId: _wsId }: TeamsAreasTabProps) {
    const { data: teams = [], isLoading, isError, refetch } = useTeams()
    const [search, setSearch] = useState("")

    // Modales de gestión
    const [isCreateEditOpen, setIsCreateEditOpen] = useState(false)
    const [teamToEdit, setTeamToEdit] = useState<Team | null>(null)
    const [isManageMembersOpen, setIsManageMembersOpen] = useState(false)
    const [teamToManage, setTeamToManage] = useState<Team | null>(null)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [teamToDelete, setTeamToDelete] = useState<Team | null>(null)

    const filteredTeams = useMemo(() => {
        return teams.filter((team) => {
            const query = search.trim().toLowerCase()
            const name = (team?.name || "").toLowerCase()
            const desc = (team?.description || "").toLowerCase()
            return !query || name.includes(query) || desc.includes(query)
        })
    }, [teams, search])

    const handleOpenCreate = () => {
        setTeamToEdit(null)
        setIsCreateEditOpen(true)
    }

    const handleOpenEdit = (team: Team) => {
        setTeamToEdit(team)
        setIsCreateEditOpen(true)
    }

    const handleOpenManageMembers = (team: Team) => {
        setTeamToManage(team)
        setIsManageMembersOpen(true)
    }

    const handleOpenDelete = (team: Team) => {
        setTeamToDelete(team)
        setIsDeleteOpen(true)
    }

    return (
        <div className="space-y-6">
            {/* Barra de filtros, búsqueda y acciones */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 items-center w-full sm:w-auto flex-1">
                    <div className="relative w-64 max-w-full">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por equipo o descripción..."
                            className="pl-8 pr-2 bg-background"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Button onClick={handleOpenCreate} className="">
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo equipo
                    </Button>
                </div>
            </div>

            {/* Contenido principal */}
            {isLoading ? (
                <div className="border rounded-lg p-4 space-y-3">
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                </div>
            ) : isError ? (
                <div className="p-8 rounded-lg border border-border text-center bg-card/30 space-y-3">
                    <AlertCircle className="size-6 text-muted-foreground mx-auto" />
                    <p className="text-xs text-muted-foreground">
                        No fue posible cargar los equipos institucionales.
                    </p>
                    <Button onClick={() => refetch()} size="sm" variant="outline" className="text-xs">
                        Reintentar
                    </Button>
                </div>
            ) : teams.length === 0 ? (
                /* Estado vacío global: sin equipos configurados */
                <div className="border rounded-lg p-10 text-center bg-card/30 flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto my-8">
                    <div className="size-10 rounded-lg border border-border text-muted-foreground flex items-center justify-center mx-auto bg-muted/20">
                        <Users className="size-5" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-foreground">
                            Comienza creando tus equipos de trabajo
                        </h4>
                        <p className="text-xs text-muted-foreground max-w-sm">
                            Organiza comités de evaluación, departamentos docentes o grupos colaborativos en la institución.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-2 pt-2">
                        <Button onClick={handleOpenCreate} className="">
                            <Plus className="size-3.5 mr-1.5" />
                            <span>Nuevo equipo</span>
                        </Button>
                    </div>
                </div>
            ) : filteredTeams.length === 0 ? (
                /* Estado vacío de búsqueda */
                <div className="border rounded-lg p-8 text-center bg-card/30 flex flex-col items-center justify-center space-y-2">
                    <p className="text-xs text-muted-foreground">
                        No se encontraron equipos que coincidan con &quot;{search}&quot;.
                    </p>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSearch("")}
                        className="text-xs h-7"
                    >
                        Limpiar búsqueda
                    </Button>
                </div>
            ) : (
                /* Tabla organizada de equipos */
                <div className="border rounded-lg overflow-hidden text-xs">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/20 hover:bg-muted/20 border-b border-border">
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Equipo
                                </TableHead>
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Descripción
                                </TableHead>
                                <TableHead className="w-36 text-center text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Miembros
                                </TableHead>
                                <TableHead className="w-28 text-center text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Tu rol
                                </TableHead>
                                <TableHead className="w-24 text-right text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3 pr-4">
                                    Opciones
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTeams.map((team) => {
                                const isLeader = team.myRole === "Leader"
                                const membersCount = team.membersCount ?? team.members?.length ?? 1

                                return (
                                    <TableRow
                                        key={team.publicId}
                                        className="hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0"
                                    >
                                        <TableCell className="text-xs font-medium text-foreground py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div
                                                    className="size-2 rounded-full shrink-0"
                                                    style={{ backgroundColor: team.color || "#10B981" }}
                                                />
                                                <span className="font-medium text-foreground">{team.name}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground max-w-md truncate py-3">
                                            {team.description || "—"}
                                        </TableCell>
                                        <TableCell className="text-center py-3">
                                            <Badge
                                                variant="outline"
                                                className="text-[11px] font-mono px-2 py-0 rounded"
                                            >
                                                {membersCount} {membersCount === 1 ? "colaborador" : "colaboradores"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-center py-3">
                                            {isLeader ? (
                                                <Badge
                                                    variant="outline"
                                                    className="text-[11px] gap-1 font-medium bg-muted/30"
                                                >
                                                    <Crown className="size-3 text-muted-foreground" />
                                                    <span>Líder</span>
                                                </Badge>
                                            ) : team.isMember ? (
                                                <Badge
                                                    variant="outline"
                                                    className="text-[11px] gap-1 font-normal text-muted-foreground"
                                                >
                                                    <User className="size-3 text-muted-foreground" />
                                                    <span>Miembro</span>
                                                </Badge>
                                            ) : (
                                                <span className="text-xs text-muted-foreground font-mono">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right py-3 pr-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="size-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    >
                                                        <MoreHorizontal className="size-4" />
                                                        <span className="sr-only">Opciones de equipo</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenEdit(team)}
                                                        className="text-xs gap-2 cursor-pointer"
                                                    >
                                                        <Pencil className="size-3.5 text-muted-foreground" />
                                                        <span>Editar</span>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenManageMembers(team)}
                                                        className="text-xs gap-2 cursor-pointer"
                                                    >
                                                        <Users className="size-3.5 text-muted-foreground" />
                                                        <span>Gestionar miembros</span>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenDelete(team)}
                                                        className="text-xs gap-2 text-destructive focus:text-destructive cursor-pointer"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        <span>Eliminar</span>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Modal: Crear / Editar Equipo */}
            <CreateEditTeamModal
                open={isCreateEditOpen}
                onOpenChange={setIsCreateEditOpen}
                teamToEdit={teamToEdit}
            />

            {/* Modal: Gestionar Miembros */}
            <ManageTeamMembersModal
                open={isManageMembersOpen}
                onOpenChange={setIsManageMembersOpen}
                team={teamToManage}
            />

            {/* Modal: Eliminar Equipo */}
            <DeleteTeamModal
                open={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
                team={teamToDelete}
            />
        </div>
    )
}
