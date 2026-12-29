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
import { PendingBadge } from "@/components/application/academic/teachers/pending-badge"
import { useSchoolTeachers } from "@/hooks/academic/use-school-teachers"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useWorkspaceStore } from "@/store/workspace-store"
import { sileo } from "sileo"

export type InstitutionalRole =
    | "Rector"
    | "Coordinador Académico"
    | "Coordinador de Convivencia"
    | "Coordinador General"
    | "Docente de Área"
    | "Director de Grupo"
    | "Orientador Escolar"
    | "Secretaría Académica"
    | "Administrativo / Tesorería"

export const ROLE_OPTIONS: InstitutionalRole[] = [
    "Rector",
    "Coordinador Académico",
    "Coordinador de Convivencia",
    "Coordinador General",
    "Docente de Área",
    "Director de Grupo",
    "Orientador Escolar",
    "Secretaría Académica",
    "Administrativo / Tesorería",
]

export const DEPARTMENT_DEFAULTS: Record<InstitutionalRole, string> = {
    "Rector": "Rectoría / Dirección General",
    "Coordinador Académico": "Coordinación Académica",
    "Coordinador de Convivencia": "Coordinación de Convivencia",
    "Coordinador General": "Coordinación General",
    "Docente de Área": "Docencia y Áreas Académicas",
    "Director de Grupo": "Docencia / Tutoría",
    "Orientador Escolar": "Orientación y Bienestar Escolar",
    "Secretaría Académica": "Secretaría y Registro Académico",
    "Administrativo / Tesorería": "Administración y Tesorería",
}

export const WORKSPACE_ROLES_INFO = {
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

export interface StaffMember {
    id: string
    userId?: string
    publicId?: string
    name: string
    email: string
    workspaceRole: "Owner" | "Admin" | "Member" | string
    role: InstitutionalRole
    department: string
    status: "active" | "invited"
    joinedAtUtc?: string
    isWorkspaceUser?: boolean
}

export function MembersRolesTab() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || ""

    // Queries
    const { data: serverMembers, isLoading: isLoadingServerMembers } = useWorkspaceMembers()
    const { teachers, seats } = useSchoolTeachers()
    const waiting = teachers.filter((t) => t.status !== "active")
    const { data: curriculum } = useCurriculum()

    const curriculumAreas = useMemo(() => curriculum?.areas || [], [curriculum])

    // UI States
    const [search, setSearch] = useState("")
    const [roleFilter, setRoleFilter] = useState<string>("all")
    const [workspaceRoleFilter, setWorkspaceRoleFilter] = useState<string>("all")
    // Storage key for local role overrides
    const storageKey = `lenio_workspace_${wsId}_staff_roles`

    // Lazy load saved role overrides
    const [localOverrides, setLocalOverrides] = useState<
        Record<string, { role?: InstitutionalRole; department?: string; workspaceRole?: string }>
    >(() => {
        if (typeof window === "undefined" || !wsId) return {}
        try {
            const raw = localStorage.getItem(storageKey)
            return raw ? JSON.parse(raw) : {}
        } catch {
            return {}
        }
    })

    // Consolidated staff list derived deterministically from server members and local overrides
    const staff: StaffMember[] = useMemo(() => {
        if (!serverMembers || !Array.isArray(serverMembers)) return []

        return serverMembers.map((sm: any) => {
            const email = (sm.email || "").toLowerCase()
            const key = sm.userId || sm.publicId || email
            const override = localOverrides[key] || localOverrides[email]

            const name =
                sm.fullName?.trim() ||
                `${sm.firstName || ""} ${sm.lastName || ""}`.trim() ||
                sm.email ||
                "Usuario sin nombre"

            // Default role mapping from workspace permissions
            let defaultRole: InstitutionalRole = "Docente de Área"
            if (sm.role === "Owner") defaultRole = "Rector"
            else if (sm.role === "Admin") defaultRole = "Coordinador Académico"

            const effectiveRole = override?.role || (sm.educationalRole as InstitutionalRole) || defaultRole
            const defaultDept = DEPARTMENT_DEFAULTS[effectiveRole] || "Docencia y Áreas Académicas"

            return {
                id: sm.userId || sm.publicId || email || `sm-${Math.random()}`,
                userId: sm.userId,
                publicId: sm.publicId,
                name,
                email: sm.email,
                workspaceRole: override?.workspaceRole || sm.role || "Member",
                role: effectiveRole,
                department: override?.department || sm.department || defaultDept,
                status: "active",
                joinedAtUtc: sm.joinedAtUtc,
                isWorkspaceUser: true,
            }
        })
    }, [serverMembers, localOverrides])

    // Seat capacity calculations
    const maxSeats = seats.max
    const occupiedSeats = staff.length
    const totalCommitted = seats.taken
    const pendingCount = Math.max(0, totalCommitted - occupiedSeats)
    const availableSeats = seats.free
    const utilizationPercentage = Math.min(100, Math.round((totalCommitted / maxSeats) * 100))
    const isSeatsExhausted = availableSeats === 0

    // Automatic role change handling
    const handleRoleChange = (memberId: string, memberEmail: string, newRole: InstitutionalRole, memberName: string) => {
        const firstArea = curriculumAreas[0]?.name
        const defaultDept =
            newRole === "Docente de Área" && firstArea
                ? firstArea
                : DEPARTMENT_DEFAULTS[newRole] || "Docencia y Áreas Académicas"

        setLocalOverrides((prev) => {
            const next = {
                ...prev,
                [memberId]: {
                    ...prev[memberId],
                    role: newRole,
                    department: prev[memberId]?.department || defaultDept,
                },
                [memberEmail.toLowerCase()]: {
                    ...prev[memberEmail.toLowerCase()],
                    role: newRole,
                    department: prev[memberEmail.toLowerCase()]?.department || defaultDept,
                },
            }
            if (typeof window !== "undefined" && wsId) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(next))
                } catch {
                    // ignore
                }
            }
            return next
        })

        sileo.success({
            title: "Rol actualizado",
            description: `Se asignó el rol "${newRole}" a ${memberName}.`,
        })
    }

    const handleDepartmentChange = (memberId: string, memberEmail: string, newDept: string, memberName: string) => {
        setLocalOverrides((prev) => {
            const next = {
                ...prev,
                [memberId]: {
                    ...prev[memberId],
                    department: newDept,
                },
                [memberEmail.toLowerCase()]: {
                    ...prev[memberEmail.toLowerCase()],
                    department: newDept,
                },
            }
            if (typeof window !== "undefined" && wsId) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(next))
                } catch {
                    // ignore
                }
            }
            return next
        })

        sileo.success({
            title: "Área asignada",
            description: `Se actualizó el área de ${memberName}.`,
        })
    }

    // Filter staff
    const filteredStaff = useMemo(() => {
        const q = search.trim().toLowerCase()
        return staff.filter((m) => {
            const matchesSearch =
                !q ||
                m.name.toLowerCase().includes(q) ||
                m.email.toLowerCase().includes(q) ||
                m.department.toLowerCase().includes(q) ||
                m.role.toLowerCase().includes(q) ||
                (m.workspaceRole || "").toLowerCase().includes(q)
            const matchesRole = roleFilter === "all" || m.role === roleFilter
            const matchesWsRole =
                workspaceRoleFilter === "all" ||
                m.workspaceRole.toLowerCase() === workspaceRoleFilter.toLowerCase()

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

                    <InviteTeachersDialog />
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
                                    <InvitationActions teacher={t} />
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
                                        Todos los roles de workspace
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
                            <Select value={roleFilter} onValueChange={setRoleFilter}>
                                <SelectTrigger className="bg-background/50 sm:w-[190px]">
                                    <SelectValue placeholder="Rol institucional" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all" className="text-xs">
                                        Todos los roles institucionales
                                    </SelectItem>
                                    {ROLE_OPTIONS.map((r) => (
                                        <SelectItem key={r} value={r} className="text-xs">
                                            {r}
                                        </SelectItem>
                                    ))}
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
                                {["Miembro", "Rol en el espacio de trabajo", "Rol en la institución", "Opciones"].map((h) => (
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
                                            Rol en el espacio de trabajo
                                        </TableHead>
                                        <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                            Rol en la institución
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

                                        const wsRoleKey =
                                            member.workspaceRole === "Owner"
                                                ? "Owner"
                                                : member.workspaceRole === "Admin"
                                                    ? "Admin"
                                                    : "Member"
                                        const wsMeta = WORKSPACE_ROLES_INFO[wsRoleKey]
                                        const WsIcon = wsMeta.icon

                                        return (
                                            <TableRow
                                                key={member.id}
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
                                                                {member.isWorkspaceUser && (
                                                                    <span
                                                                        title="Usuario verificado de Lenio"
                                                                        className="inline-block size-1.5 rounded-full bg-primary shrink-0"
                                                                    />
                                                                )}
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

                                                {/* 3. Official Institutional Role & Area */}
                                                <TableCell className="py-3">
                                                    <div className="space-y-1.5 max-w-[280px]">
                                                        <Select
                                                            value={member.role}
                                                            onValueChange={(val) =>
                                                                handleRoleChange(member.id, member.email, val as InstitutionalRole, member.name)
                                                            }
                                                        >
                                                            <SelectTrigger className="bg-background/50 w-full">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {ROLE_OPTIONS.map((r) => (
                                                                    <SelectItem key={r} value={r} className="text-xs">
                                                                        {r}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>

                                                        {/* If Docente de Área, specify and show which area it is */}
                                                        {member.role === "Docente de Área" && (
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-[10px] text-muted-foreground shrink-0 font-medium">
                                                                    Área:
                                                                </span>
                                                                {curriculumAreas.length > 0 ? (
                                                                    <Select
                                                                        value={member.department}
                                                                        onValueChange={(val) =>
                                                                            handleDepartmentChange(member.id, member.email, val, member.name)
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="bg-background/50 flex-1">
                                                                            <SelectValue placeholder="Seleccionar área" />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {curriculumAreas.map((area) => (
                                                                                <SelectItem key={area.id} value={area.name} className="text-xs">
                                                                                    {area.name}
                                                                                </SelectItem>
                                                                            ))}
                                                                        </SelectContent>
                                                                    </Select>
                                                                ) : (
                                                                    <Input
                                                                        value={member.department}
                                                                        onChange={(e) =>
                                                                            handleDepartmentChange(member.id, member.email, e.target.value, member.name)
                                                                        }
                                                                        placeholder="Ej. Matemáticas"
                                                                        className="bg-background/50 flex-1"
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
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
