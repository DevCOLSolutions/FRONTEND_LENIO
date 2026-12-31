"use client"

import React, { useState, useMemo } from "react"
import {
    Search,
    Crown,
    ShieldCheck,
    UserCheck,
    User,
    MoreHorizontal,
    Copy,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { InvitationActions } from "@/components/application/academic/teachers/invitation-actions"
import { InviteTeachersDialog } from "@/components/application/academic/teachers/invite-teachers-dialog"
import { PositionsMenu } from "@/components/application/academic/teachers/positions-menu"
import { PendingBadge } from "@/components/application/academic/teachers/pending-badge"
import { useSchoolTeachers } from "@/hooks/academic/use-school-teachers"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { positionsText, SCHOOL_POSITIONS, type SchoolPosition } from "@/lib/academic/positions"
import { sileo } from "sileo"

const WORKSPACE_ROLES_INFO = {
    Owner: {
        label: "Propietario",
        icon: Crown,
        badgeClass: "border-amber-500/30 text-amber-700 dark:text-amber-400 bg-amber-500/10",
        description: "Máxima autoridad del espacio. Control de facturación, plan y gobierno institucional.",
    },
    Admin: {
        label: "Administrador",
        icon: ShieldCheck,
        badgeClass: "border-blue-500/30 text-blue-700 dark:text-blue-400 bg-blue-500/10",
        description: "Gestión institucional y académica. Configuración de años lectivos, periodos y miembros.",
    },
    Member: {
        label: "Colaborador",
        icon: UserCheck,
        badgeClass: "border-border text-muted-foreground bg-muted/40",
        description: "Perfil docente o administrativo operativo. Registro de clases, notas y asistencia.",
    },
} as const

export function MembersRolesTab() {
    // Queries
    const { data: serverMembers, isLoading: isLoadingServerMembers } = useWorkspaceMembers()
    const { teachers, seats } = useSchoolTeachers()
    const waiting = teachers.filter((t) => t.status !== "active")
    const canManagePeople = useSchoolPermission("ManagePeople")

    // UI States
    const [search, setSearch] = useState("")
    const [roleFilter, setRoleFilter] = useState<SchoolPosition | "all" | "none">("all")
    const [workspaceRoleFilter, setWorkspaceRoleFilter] = useState<string>("all")

    const staff = useMemo(
        () => (serverMembers ?? []).map((m) => ({ ...m, name: m.fullName?.trim() || m.email, positions: m.positions ?? [] })),
        [serverMembers]
    )

    // Seat capacity calculations
    const maxSeats = seats.max
    const occupiedSeats = staff.length
    const totalCommitted = seats.taken
    const pendingCount = Math.max(0, totalCommitted - occupiedSeats)
    const availableSeats = seats.free
    const utilizationPercentage = Math.min(100, Math.round((totalCommitted / maxSeats) * 100))
    const isSeatsExhausted = availableSeats === 0

    // Filter staff
    const filteredStaff = useMemo(() => {
        const q = search.trim().toLowerCase()
        return staff.filter((m) => {
            const matchesSearch =
                !q ||
                m.name.toLowerCase().includes(q) ||
                m.email.toLowerCase().includes(q) ||
                positionsText(m.positions).toLowerCase().includes(q)
            const matchesRole = roleFilter === "all" || (roleFilter === "none" ? m.positions.length === 0 : m.positions.includes(roleFilter))
            const matchesWsRole =
                workspaceRoleFilter === "all" ||
                m.role.toLowerCase() === workspaceRoleFilter.toLowerCase()

            return matchesSearch && matchesRole && matchesWsRole
        })
    }, [staff, search, roleFilter, workspaceRoleFilter])

    return (
        <TooltipProvider delayDuration={200}>
            <div>
                {/* 1. SEAT CAPACITY TOOLBAR (Circular Gauge + Invite CTA) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
                    {/* Circular spinner / gauge */}
                    <div className="flex items-center gap-3.5">
                        <div className="relative size-12 shrink-0 flex items-center justify-center">
                            <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                                <circle
                                    cx="18"
                                    cy="18"
                                    r="15"
                                    className="stroke-muted"
                                    strokeWidth="3"
                                    fill="none"
                                />
                                <circle
                                    cx="18"
                                    cy="18"
                                    r="15"
                                    className={cn(
                                        "transition-all duration-500 ease-out",
                                        isSeatsExhausted ? "stroke-amber-500" : "stroke-foreground"
                                    )}
                                    strokeWidth="3"
                                    strokeDasharray={2 * Math.PI * 15}
                                    strokeDashoffset={
                                        2 * Math.PI * 15 * (1 - utilizationPercentage / 100)
                                    }
                                    strokeLinecap="round"
                                    fill="none"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-[11px] font-semibold text-foreground">
                                    {totalCommitted}
                                    <span className="text-[9px] font-normal text-muted-foreground">/{maxSeats}</span>
                                </span>
                            </div>
                        </div>

                        <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-foreground">
                                    Plazas ocupadas: {totalCommitted} de {maxSeats}
                                </span>
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        "text-[10px] font-normal px-1.5 py-0",
                                        isSeatsExhausted
                                            ? "border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10"
                                            : "border-border text-muted-foreground bg-muted/20"
                                    )}
                                >
                                    {isSeatsExhausted ? "Capacidad máxima" : `${availableSeats} disponibles`}
                                </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                {occupiedSeats} {occupiedSeats === 1 ? "activo" : "activos"}
                                {pendingCount > 0 && ` · ${pendingCount} pendiente${pendingCount === 1 ? "" : "s"}`}
                            </p>
                        </div>
                    </div>

                    {canManagePeople && <InviteTeachersDialog />}
                </div>

                {/* 2. PENDING INVITATIONS (If any) */}
                {waiting.length > 0 && (
                    <section className="rounded-lg border border-border bg-card p-4">
                        <h4 className="text-sm font-medium text-foreground">Aún no aceptan la invitación · {waiting.length}</h4>
                        <ul className="mt-2 divide-y divide-border">
                            {waiting.map((t) => (
                                <li key={t.id} className="flex flex-wrap items-center gap-2 py-2">
                                    <span className="min-w-0 flex-1 truncate text-sm text-foreground">{t.email}</span>
                                    <PendingBadge status={t.status} />
                                    {canManagePeople && <InvitationActions teacher={t} />}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {/* 3. MAIN MEMBERS & ROLES TABLE */}
                <div className="py-3">
                    {/* Search & Filters */}
                    <div className="mb-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full max-w-2xl">
                            {/* Search */}
                            <div className="relative w-64 max-w-full">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar miembro o correo..."
                                    className="pl-8 pr-2 bg-background"
                                />
                            </div>

                            {/* Filter: Workspace Role */}
                            <Select value={workspaceRoleFilter} onValueChange={setWorkspaceRoleFilter}>
                                <SelectTrigger className="bg-background/50 sm:w-[170px]">
                                    <SelectValue placeholder="Rol en espacio" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-xs">
                                        Todos los roles
                                    </SelectItem>
                                    <SelectItem value="owner" className="text-xs">
                                        Propietario
                                    </SelectItem>
                                    <SelectItem value="admin" className="text-xs">
                                        Administrador
                                    </SelectItem>
                                    <SelectItem value="member" className="text-xs">
                                        Colaborador
                                    </SelectItem>
                                </SelectContent>
                            </Select>

                            {/* Filter: Educational Role */}
                            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as typeof roleFilter)}>
                                <SelectTrigger className="bg-background/50 sm:w-[190px]">
                                    <SelectValue placeholder="Cargo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-xs">
                                        Todos los cargos
                                    </SelectItem>
                                    {SCHOOL_POSITIONS.map((p) => (
                                        <SelectItem key={p.id} value={p.id} className="text-xs">
                                            {p.label}
                                        </SelectItem>
                                    ))}
                                    <SelectItem value="none" className="text-xs">
                                        Sin cargo
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="text-xs text-muted-foreground self-center">
                            Mostrando {filteredStaff.length} de {staff.length}
                        </div>
                    </div>

                    {/* Table or Loading */}
                    {isLoadingServerMembers ? (
                        <div className="border border-border rounded-lg overflow-hidden">
                            <div className="border-b border-border px-4 py-3 grid grid-cols-[2fr_1fr_2fr_auto] gap-4 bg-muted/20">
                                {["Miembro", "Rol en el espacio", "Cargos en el colegio", "Opciones"].map((h) => (
                                    <div key={h} className="h-4 bg-muted rounded animate-pulse" />
                                ))}
                            </div>
                            {[...Array(3)].map((_, i) => (
                                <div
                                    key={i}
                                    className="px-4 py-3.5 border-b border-border last:border-b-0 grid grid-cols-[2fr_1fr_2fr_auto] gap-4 items-center"
                                >
                                    {[...Array(4)].map((_, j) => (
                                        <div key={j} className="h-4 bg-muted rounded animate-pulse" />
                                    ))}
                                </div>
                            ))}
                        </div>
                    ) : filteredStaff.length === 0 ? (
                        <div className="p-8 text-center border border-dashed border-border rounded-lg bg-muted/10 space-y-2">
                            <User className="size-6 text-muted-foreground mx-auto" />
                            <p className="text-xs font-semibold text-foreground">
                                {search || roleFilter !== "all" || workspaceRoleFilter !== "all"
                                    ? "No se encontraron miembros con los filtros aplicados"
                                    : "No hay miembros en este espacio institucional"}
                            </p>
                            <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                                {search || roleFilter !== "all" || workspaceRoleFilter !== "all"
                                    ? "Prueba modificando la búsqueda o restableciendo los selectores de rol."
                                    : "Usa el botón de arriba para invitar docentes y personal directivo a este espacio."}
                            </p>
                        </div>
                    ) : (
                        <div className="border border-border rounded-lg overflow-hidden text-xs">
                            <Table>
                                <TableHeader className="bg-muted/40">
                                    <TableRow className="bg-muted/20 hover:bg-muted/20 border-b border-border">
                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                            Miembro
                                        </TableHead>
                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                            Rol en el espacio
                                        </TableHead>
                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                            Cargos en el colegio
                                        </TableHead>
                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3 text-right">
                                            Opciones
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStaff.map((member) => {
                                        const initials =
                                            member.name
                                                .split(" ")
                                                .map((n) => n[0])
                                                .slice(0, 2)
                                                .join("")
                                                .toUpperCase() || "U"

                                        const wsRoleKey = member.role === "Owner" || member.role === "Admin" ? member.role : "Member"
                                        const wsMeta = WORKSPACE_ROLES_INFO[wsRoleKey]
                                        const WsIcon = wsMeta.icon

                                        return (
                                            <TableRow
                                                key={member.userId}
                                                className="hover:bg-muted/30 border-b border-border last:border-b-0 transition-colors"
                                            >
                                                {/* 1. Member Details */}
                                                <TableCell className="font-medium text-foreground py-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="size-8 rounded-lg border border-border bg-muted/40 text-foreground font-semibold flex items-center justify-center text-xs shrink-0">
                                                            {initials}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <p className="font-medium text-foreground truncate">
                                                                    {member.name}
                                                                </p>
                                                            </div>
                                                            <p className="text-[11px] text-muted-foreground font-mono truncate">
                                                                {member.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>

                                                {/* 2. Workspace Role */}
                                                <TableCell className="py-3">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Badge
                                                                variant="outline"
                                                                className={`text-[10px] font-medium px-2 py-0.5 gap-1 inline-flex items-center cursor-help ${wsMeta.badgeClass}`}
                                                            >
                                                                <WsIcon className="size-3 shrink-0" />
                                                                <span>{wsMeta.label}</span>
                                                            </Badge>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="text-xs max-w-xs">
                                                            {wsMeta.description}
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TableCell>

                                                {/* 3. Cargos */}
                                                <TableCell className="py-3">
                                                    {wsRoleKey === "Member" && canManagePeople ? (
                                                        <PositionsMenu userId={member.userId} name={member.name} positions={member.positions} />
                                                    ) : (
                                                        <span className="text-sm text-muted-foreground">
                                                            {positionsText(member.positions) || (wsRoleKey === "Member" ? "Sin cargo" : "Puede todo por su rol")}
                                                        </span>
                                                    )}
                                                </TableCell>

                                                {/* 4. Options */}
                                                <TableCell className="text-right py-3 pr-4">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="size-8 p-0 text-muted-foreground hover:text-foreground"
                                                            >
                                                                <MoreHorizontal className="size-4" />
                                                                <span className="sr-only">Opciones</span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() => {
                                                                    navigator.clipboard.writeText(member.email)
                                                                    sileo.success({
                                                                        title: "Correo copiado",
                                                                        description: member.email,
                                                                    })
                                                                }}
                                                                className="text-xs gap-2"
                                                            >
                                                                <Copy className="size-3.5 text-muted-foreground" />
                                                                Copiar correo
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
                </div>
            </div>
        </TooltipProvider>
    )
}
