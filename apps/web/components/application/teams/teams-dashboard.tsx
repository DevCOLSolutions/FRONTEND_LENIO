"use client"

import React, { useState, useMemo } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { StatCard, StatGrid } from "@workspace/ui/components/stat-card"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    Users,
    UserPlus,
    Plus,
    Search,
    Crown,
    MoreVertical,
    Pencil,
    Trash2,
    Layers,
} from "lucide-react"
import { Team } from "@/types/team"
import { useTeams } from "@/hooks/teams/use-teams"
import { ListPageTemplate } from "@/components/application/layouts"
import { CreateEditTeamModal } from "./create-edit-team-modal"
import { ManageTeamMembersModal } from "./manage-team-members-modal"
import { DeleteTeamModal } from "./delete-team-modal"

export function TeamsDashboard() {
    const { data: teams = [], isLoading, isError, refetch } = useTeams()

    const [search, setSearch] = useState("")
    const [filter, setFilter] = useState<"all" | "mine">("all")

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
            const matchesSearch = !query || name.includes(query) || desc.includes(query)

            if (filter === "mine") {
                return matchesSearch && (team.isMember || team.myRole != null)
            }
            return matchesSearch
        })
    }, [teams, search, filter])

    const myTeamsCount = useMemo(() => {
        return teams.filter((t) => t.isMember || t.myRole != null).length
    }, [teams])

    const leadingCount = useMemo(() => {
        return teams.filter((t) => t.myRole === "Leader").length
    }, [teams])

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
        <>
            <ListPageTemplate
                title="Equipos de trabajo"
                description="Departamentos, áreas académicas y grupos colaborativos dentro de tu espacio de trabajo."
                badge={
                    !isLoading ? (
                        <Badge variant="secondary">{teams.length}</Badge>
                    ) : undefined
                }
                actions={
                    <Button onClick={handleOpenCreate} size="sm" className="gap-1.5">
                        <Plus className="size-4" />
                        <span>Nuevo equipo</span>
                    </Button>
                }
                stats={
                    <StatGrid columns={3}>
                        <StatCard
                            label="Total de equipos"
                            value={teams.length}
                            icon={<Layers />}
                            isLoading={isLoading}
                        />
                        <StatCard
                            label="Mis equipos"
                            value={myTeamsCount}
                            icon={<Users />}
                            tone="info"
                            isLoading={isLoading}
                        />
                        <StatCard
                            label="Equipos que lideras"
                            value={leadingCount}
                            icon={<Crown />}
                            tone="warning"
                            isLoading={isLoading}
                        />
                    </StatGrid>
                }
                toolbar={
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <SegmentedControl
                            value={filter}
                            onValueChange={setFilter}
                            ariaLabel="Filtrar equipos"
                            options={[
                                { value: "all", label: "Todos", count: teams.length },
                                { value: "mine", label: "Mis equipos", count: myTeamsCount },
                            ]}
                        />

                        <div className="relative w-full sm:w-64">
                            <Search className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            <Input
                                type="text"
                                placeholder="Buscar por nombre..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8 bg-background"
                            />
                        </div>
                    </div>
                }
            >
                {isError ? (
                    <ErrorState
                        title="No pudimos cargar los equipos"
                        description="Revisa tu conexión e intenta recargar la lista de equipos."
                        onRetry={() => refetch()}
                    />
                ) : isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="rounded-lg border border-border bg-card p-4 space-y-3 shadow-xs"
                            >
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-8 rounded-lg shrink-0" />
                                    <div className="space-y-1.5 flex-1">
                                        <Skeleton className="h-4 w-36 rounded" />
                                        <Skeleton className="h-3 w-20 rounded" />
                                    </div>
                                </div>
                                <Skeleton className="h-3.5 w-full rounded" />
                                <Skeleton className="h-3.5 w-4/5 rounded" />
                                <div className="pt-2 border-t border-border flex items-center justify-between">
                                    <Skeleton className="h-4 w-24 rounded" />
                                    <Skeleton className="h-7 w-20 rounded-md" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredTeams.length === 0 ? (
                    <EmptyState
                        icon={<Users />}
                        title={search ? "No se encontraron equipos" : "Aún no hay equipos creados"}
                        description={
                            search
                                ? "Intenta con otro término de búsqueda o limpia el filtro."
                                : "Crea tu primer departamento, área académica o equipo docente para coordinar tareas colaborativas."
                        }
                        action={
                            <Button onClick={handleOpenCreate} size="sm" className="gap-1.5">
                                <Plus className="size-4" />
                                <span>Crear primer equipo</span>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredTeams.map((team) => {
                            const teamColor = team.color
                            const isLeader = team.myRole === "Leader"
                            const isMember = team.isMember

                            return (
                                <div
                                    key={team.publicId}
                                    className="group relative flex flex-col rounded-lg border border-border bg-card hover:shadow-sm transition-shadow overflow-hidden"
                                >
                                    <div
                                        className="h-1 w-full shrink-0 bg-primary/40"
                                        style={teamColor ? { backgroundColor: teamColor } : undefined}
                                    />

                                    <div className="p-4 flex flex-col flex-1 gap-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div
                                                    className="size-8 rounded-lg flex items-center justify-center bg-muted text-foreground shrink-0"
                                                    style={
                                                        teamColor
                                                            ? { backgroundColor: teamColor, color: "#ffffff" }
                                                            : undefined
                                                    }
                                                >
                                                    <Users className="size-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-semibold text-foreground truncate">
                                                        {team.name}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 mt-0.5">
                                                        {isLeader ? (
                                                            <Badge variant="warning">
                                                                <Crown className="size-3" />
                                                                Líder
                                                            </Badge>
                                                        ) : isMember ? (
                                                            <Badge variant="secondary">Miembro</Badge>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        aria-label={`Opciones de ${team.name}`}
                                                        className="text-muted-foreground hover:text-foreground shrink-0"
                                                    >
                                                        <MoreVertical className="size-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenManageMembers(team)}
                                                        className="gap-2 cursor-pointer text-xs"
                                                    >
                                                        <UserPlus className="size-4 text-muted-foreground" />
                                                        <span>Gestionar miembros</span>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenEdit(team)}
                                                        className="gap-2 cursor-pointer text-xs"
                                                    >
                                                        <Pencil className="size-4 text-muted-foreground" />
                                                        <span>Editar equipo</span>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => handleOpenDelete(team)}
                                                        className="gap-2 cursor-pointer text-xs text-destructive focus:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" />
                                                        <span>Eliminar equipo</span>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>

                                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">
                                            {team.description || "Sin descripción proporcionada."}
                                        </p>

                                        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-1.5 text-muted-foreground">
                                                <Users className="size-3.5" />
                                                <span>
                                                    {team.membersCount}{" "}
                                                    {team.membersCount === 1 ? "colaborador" : "colaboradores"}
                                                </span>
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleOpenManageMembers(team)}
                                                className="gap-1.5"
                                            >
                                                <UserPlus className="size-3.5" />
                                                <span>Miembros</span>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </ListPageTemplate>

            <CreateEditTeamModal
                open={isCreateEditOpen}
                onOpenChange={setIsCreateEditOpen}
                teamToEdit={teamToEdit}
            />

            <ManageTeamMembersModal
                open={isManageMembersOpen}
                onOpenChange={setIsManageMembersOpen}
                team={teamToManage}
            />

            <DeleteTeamModal
                open={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
                team={teamToDelete}
            />
        </>
    )
}
