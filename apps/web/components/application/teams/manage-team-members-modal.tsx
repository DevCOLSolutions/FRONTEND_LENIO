"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Users,
    UserPlus,
    Trash2,
    Crown,
    Loader2,
    Mail,
    Search,
} from "lucide-react"
import { Team, TeamRole } from "@/types/team"
import {
    useTeam,
    useTeamMembers,
    useWorkspaceMembers,
    useAddTeamMembers,
    useRemoveTeamMember,
} from "@/hooks/teams/use-teams"
import { cn } from "@workspace/ui/lib/utils"

interface ManageTeamMembersModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    team: Team | null
}

export function ManageTeamMembersModal({
    open,
    onOpenChange,
    team,
}: ManageTeamMembersModalProps) {
    const teamId = team?.publicId
    const { data: teamDetail, isLoading: isLoadingTeam } = useTeam(open ? teamId : undefined)
    const { data: teamMembers = [] } = useTeamMembers(open ? teamId : undefined)
    const { data: wsMembers = [], isLoading: isLoadingWsMembers } = useWorkspaceMembers()

    const addMemberMutation = useAddTeamMembers()
    const removeMemberMutation = useRemoveTeamMember()

    const [selectedUserId, setSelectedUserId] = useState<string>("")
    const [selectedRole, setSelectedRole] = useState<TeamRole>("Member")
    const [searchQuery, setSearchQuery] = useState("")

    if (!team) return null

    const currentMembers = teamMembers.length > 0 ? teamMembers : (teamDetail?.members || [])
    const currentMemberUserIds = new Set(currentMembers.map((m) => m.userId))

    // Available workspace members who are not yet in the team
    const eligibleMembers = wsMembers.filter((m) => !currentMemberUserIds.has(m.userId))

    const filteredCurrentMembers = currentMembers.filter((m) => {
        const query = searchQuery.trim().toLowerCase()
        if (!query) return true
        const first = (m?.firstName || "").toLowerCase()
        const last = (m?.lastName || "").toLowerCase()
        const fullName = `${first} ${last}`.trim()
        const email = (m?.email || "").toLowerCase()
        return first.includes(query) || last.includes(query) || fullName.includes(query) || email.includes(query)
    })

    const handleAddMember = async () => {
        if (!selectedUserId || !teamId) return
        try {
            await addMemberMutation.mutateAsync({
                teamId,
                payload: {
                    userIds: [selectedUserId],
                    role: selectedRole,
                },
            })
            setSelectedUserId("")
            setSelectedRole("Member")
        } catch {
            // Manejado en el hook
        }
    }

    const handleRemoveMember = async (userId: string) => {
        if (!teamId) return
        try {
            await removeMemberMutation.mutateAsync({
                teamId,
                userId,
            })
        } catch {
            // Manejado en el hook
        }
    }

    const getInitials = (first?: string | null, last?: string | null, email?: string | null) => {
        const f = first?.trim()?.[0] || ""
        const l = last?.trim()?.[0] || ""
        if (f || l) return `${f}${l}`.toUpperCase()
        if (email?.trim()) return email.trim()[0]?.toUpperCase() || "U"
        return "U"
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[88vh] flex flex-col p-0 overflow-hidden bg-white border border-border shadow-2xl">
                {/* Header */}
                <div className="p-5 border-b border-border/70 bg-muted/20">
                    <div className="flex items-center gap-3">
                        <div
                            className="size-10 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0"
                            style={{ backgroundColor: team.color || "#10B981" }}
                        >
                            <Users className="size-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <DialogTitle className="text-base font-semibold truncate">
                                Miembros de {team.name}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-0.5 truncate">
                                {team.description || "Gestión de colaboradores y roles en este equipo"}
                            </DialogDescription>
                        </div>
                        <Badge variant="outline" className="text-xs shrink-0">
                            {currentMembers.length} {currentMembers.length === 1 ? "miembro" : "miembros"}
                        </Badge>
                    </div>
                </div>

                {/* Add Member Section */}
                <div className="p-4 border-b border-border/60 bg-muted/10 space-y-2.5">
                    <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                        <UserPlus className="size-3.5 text-primary" />
                        <span>Agregar miembro del espacio de trabajo</span>
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="flex-1">
                            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                <SelectTrigger className="bg-white">
                                    <SelectValue placeholder="Seleccionar colaborador del workspace..." />
                                </SelectTrigger>
                                <SelectContent className="max-h-56">
                                    {eligibleMembers.length === 0 ? (
                                        <div className="p-3 text-xs text-center text-muted-foreground">
                                            {isLoadingWsMembers
                                                ? "Cargando colaboradores..."
                                                : "Todos los colaboradores ya pertenecen al equipo."}
                                        </div>
                                    ) : (
                                        eligibleMembers.map((member) => (
                                            <SelectItem key={member.userId} value={member.userId} className="text-xs">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{member.fullName || member.email}</span>
                                                    <span className="text-[10px] text-muted-foreground font-mono">
                                                        ({member.email})
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full sm:w-36">
                            <Select value={selectedRole} onValueChange={(val: TeamRole) => setSelectedRole(val)}>
                                <SelectTrigger className="bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Member" className="text-xs">
                                        Miembro
                                    </SelectItem>
                                    <SelectItem value="Leader" className="text-xs">
                                        Líder (Coord.)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            type="button"
                            size="sm"
                            onClick={handleAddMember}
                            disabled={!selectedUserId || addMemberMutation.isPending}
                            className="text-xs gap-1.5 shrink-0"
                        >
                            {addMemberMutation.isPending ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <UserPlus className="size-3.5" />
                            )}
                            <span>Agregar</span>
                        </Button>
                    </div>

                    <p className="text-[10px] text-muted-foreground">
                        Invariante: Solo se pueden agregar usuarios registrados en el workspace.
                    </p>
                </div>

                {/* Search & Members List */}
                <div className="p-4 flex-1 overflow-y-auto space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Colaboradores en el equipo ({filteredCurrentMembers.length})
                        </span>

                        {currentMembers.length > 5 && (
                            <div className="relative w-48">
                                <Search className="size-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Buscar miembro..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full h-8 pl-8 pr-2.5 text-xs rounded-md border border-input bg-background outline-none focus:ring-1 focus:ring-ring"
                                />
                            </div>
                        )}
                    </div>

                    {isLoadingTeam ? (
                        <div className="py-8 flex flex-col items-center justify-center text-muted-foreground gap-2">
                            <Loader2 className="size-5 animate-spin text-primary" />
                            <span className="text-xs">Cargando miembros del equipo...</span>
                        </div>
                    ) : filteredCurrentMembers.length === 0 ? (
                        <div className="py-8 text-center text-xs text-muted-foreground border border-dashed rounded-xl p-6">
                            No hay miembros registrados en este equipo aún.
                        </div>
                    ) : (
                        <div className="divide-y divide-border/60 border border-border/60 rounded-xl overflow-hidden">
                            {filteredCurrentMembers.map((member) => {
                                const isLeader = member.role === "Leader"
const isRemoving =
    removeMemberMutation.isPending &&
    removeMemberMutation.variables?.userId === member.userId

                                return (
                                    <div
                                        key={member.userId}
                                        className="p-3 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div
                                                className={cn(
                                                    "size-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 shadow-2xs",
                                                    isLeader
                                                        ? "bg-violet-100 text-violet-700"
                                                        : "bg-muted text-muted-foreground"
                                                )}
                                            >
                                                {getInitials(member.firstName, member.lastName, member.email)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <p className="text-xs font-medium text-foreground truncate">
                                                        {(`${member.firstName || ""} ${member.lastName || ""}`).trim() || member.email || "Usuario"}
                                                    </p>
                                                    {isLeader ? (
                                                        <Badge className="bg-violet-100 text-violet-800 hover:bg-violet-100 border-none text-[10px] font-semibold px-1.5 py-0">
                                                            <Crown className="size-2.5 mr-0.5" />
                                                            Líder
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                                            Miembro
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                                                    <Mail className="size-3 text-muted-foreground/70" />
                                                    <span>{member.email}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleRemoveMember(member.userId)}
                                            disabled={isRemoving}
                                            className="size-8 text-muted-foreground hover:text-rose-600 hover:bg-rose-50"
                                            title="Remover del equipo"
                                        >
                                            {isRemoving ? (
                                                <Loader2 className="size-3.5 animate-spin" />
                                            ) : (
                                                <Trash2 className="size-3.5" />
                                            )}
                                        </Button>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
