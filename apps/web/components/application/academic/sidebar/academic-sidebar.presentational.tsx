"use client"

import React from "react"
import Link from "next/link"
import { PanelLeftClose, PanelLeftOpen, ChevronDown, Check, CalendarRange, SlidersHorizontal, RotateCcw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@workspace/ui/components/sidebar"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import type { AcademicYear } from "@/types/academic-year"
import type {
    AcademicSidebarGroupConfig,
    AcademicSidebarGroupId,
    AcademicSidebarItemId,
} from "./academic-sidebar.types"

export interface AcademicActiveYearInfo {
    name: string
    status: string
    statusLabel: string
}

export interface AcademicSidebarPresentationalProps {
    groups: AcademicSidebarGroupConfig[]
    activeItemId: AcademicSidebarItemId | null
    nanoId: string
    activeYearInfo?: AcademicActiveYearInfo | null
    hasActiveYear: boolean
    pendingItemsMap: Record<string, boolean>
    collapsedGroups: Record<AcademicSidebarGroupId, boolean>
    onToggleGroup: (groupId: AcademicSidebarGroupId) => void
    isOpen: boolean
    onToggleSidebar: () => void
    years?: AcademicYear[]
    selectedYear?: AcademicYear | null
    activeYear?: AcademicYear | null
    isViewingActiveYear?: boolean
    isLoading?: boolean
    isPeriodsLoading?: boolean
    isAcademicYearsActive?: boolean
    onSelectYear?: (yearId: string) => void
    onReturnToActiveYear?: () => void
    t: (key: string, fallback?: string) => string
}

export function AcademicSidebarPresentational({
    groups,
    activeItemId,
    nanoId,
    activeYearInfo: _activeYearInfo,
    hasActiveYear: _hasActiveYear,
    pendingItemsMap,
    collapsedGroups,
    onToggleGroup,
    isOpen,
    onToggleSidebar,
    years = [],
    selectedYear,
    activeYear,
    isViewingActiveYear = true,
    isLoading = false,
    isPeriodsLoading = false,
    isAcademicYearsActive = false,
    onSelectYear,
    onReturnToActiveYear,
    t,
}: AcademicSidebarPresentationalProps) {
    const titleText = t("title", "Configuración Académica")

    // Determinar año escolar en visualización (únicamente año seleccionado explícitamente o año oficial activo)
    const displayYear = selectedYear ?? (years.length > 0 ? years.find((y) => y.isCurrentActive) ?? null : null)
    const displayYearPeriod = displayYear?.currentPeriod ?? null
    const displayYearPeriodsCount = displayYear?.temporality?.periods?.length ?? 0

    return (
        <aside className="relative shrink-0 flex" aria-label={titleText}>
            {/* Panel de navegación lateral */}
            <div
                className={cn(
                    "border-r border-sidebar-border flex flex-col shrink-0 min-h-0 overflow-hidden transition-[width] duration-200 ease-in-out bg-background select-none",
                    isOpen ? "w-72" : "w-0 border-r-0"
                )}
            >
                <div className="w-72 flex flex-col h-full shrink-0">
                    {/* Encabezado del Sidebar */}
                    <div className="px-4 py-3.5 border-b border-sidebar-border flex items-center justify-between shrink-0">
                        <h2 className="text-base font-semibold text-foreground tracking-tight">
                            {titleText}
                        </h2>
                    </div>

                    {/* Navegación por grupos */}
                    <nav
                        className="flex-1 overflow-y-auto p-2 space-y-3"
                        aria-label={titleText}
                    >
                        {groups.map((group) => {
                            if (group.items.length === 0) return null

                            const isCollapsed = Boolean(collapsedGroups[group.id])
                            const groupTitle = t(group.titleKey, group.defaultTitle)

                            return (
                                <div key={group.id} className="space-y-1">
                                    <SidebarGroup className="p-0">
                                        {/* Cabecera del grupo */}
                                        <div className="flex items-center justify-between px-2.5 py-1.5 select-none gap-2">
                                            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 truncate">
                                                {groupTitle}
                                            </span>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {/* Indicador compacto cuando el grupo 'Año escolar' está colapsado */}
                                                {group.id === "academic_year" && isCollapsed && displayYear && (
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground border border-border/60">
                                                        <span
                                                            className={cn(
                                                                "size-1.5 rounded-full shrink-0",
                                                                displayYearPeriod
                                                                    ? "bg-emerald-500 animate-pulse"
                                                                    : displayYear.status === "closed"
                                                                    ? "bg-muted-foreground"
                                                                    : "bg-amber-500"
                                                            )}
                                                        />
                                                        <span>{displayYear.name}</span>
                                                    </span>
                                                )}

                                                {/* Botón colapsar / expandir grupo */}
                                                <button
                                                    type="button"
                                                    onClick={() => onToggleGroup(group.id)}
                                                    className="size-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer shrink-0"
                                                    aria-label={isCollapsed ? `Expandir ${groupTitle}` : `Colapsar ${groupTitle}`}
                                                    aria-expanded={!isCollapsed}
                                                >
                                                    <ChevronDown
                                                        className={cn(
                                                            "size-3.5 transition-transform duration-200",
                                                            isCollapsed && "-rotate-90"
                                                        )}
                                                    />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Selector dropdown interactivo de año escolar (ancho completo, alineado con items) */}
                                        {!isCollapsed && group.id === "academic_year" && isLoading && !displayYear && (
                                            <div className="px-1.5 pb-1 pt-0.5">
                                                <Skeleton className="h-8 w-full rounded-md" />
                                            </div>
                                        )}
                                        {!isCollapsed && group.id === "academic_year" && !(isLoading && !displayYear) && (
                                            <div className="px-1.5 pb-1 pt-0.5">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className={cn(
                                                                "w-full flex items-center justify-between gap-2 h-8 px-2.5 rounded-md border border-border/80 bg-background hover:bg-muted/50 hover:border-primary/40 transition-all text-xs select-none group cursor-pointer text-left shadow-xs",
                                                                isAcademicYearsActive && "border-primary/50 bg-sidebar-accent/50 font-medium"
                                                            )}
                                                            title={
                                                                displayYear
                                                                    ? displayYearPeriod
                                                                        ? `Año en visualización: ${displayYear.name} · Periodo activo: ${displayYearPeriod.name}`
                                                                        : displayYearPeriodsCount === 0
                                                                        ? `Año en visualización: ${displayYear.name} · Sin periodos definidos`
                                                                        : `Año en visualización: ${displayYear.name} · Sin periodo activo`
                                                                    : "No hay año escolar activo"
                                                            }
                                                        >
                                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                <span className="relative flex h-2 w-2 shrink-0">
                                                                    {displayYearPeriod ? (
                                                                        <>
                                                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                                                        </>
                                                                    ) : displayYear?.status === "closed" ? (
                                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-muted-foreground" />
                                                                    ) : displayYear ? (
                                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                                                                    ) : (
                                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-muted-foreground/40" />
                                                                    )}
                                                                </span>
                                                                <span className="font-semibold text-foreground group-hover:text-primary transition-colors shrink-0">
                                                                    {displayYear ? displayYear.name : "Sin año activo"}
                                                                </span>
                                                                {displayYear && !isViewingActiveYear && (
                                                                    <span className={cn(
                                                                        "text-[9px] px-1 py-0.2 rounded font-normal shrink-0",
                                                                        displayYear.status === "closed"
                                                                            ? "bg-muted text-muted-foreground"
                                                                            : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                                                    )}>
                                                                        {displayYear.status === "closed" ? "Histórico" : "Planeación"}
                                                                    </span>
                                                                )}
                                                                {displayYear && (
                                                                    <>
                                                                        <span className="text-muted-foreground/40 text-[10px] shrink-0">•</span>
                                                                        <span className="text-muted-foreground text-[11px] truncate">
                                                                            {displayYearPeriod
                                                                                ? displayYearPeriod.name
                                                                                : isPeriodsLoading
                                                                                ? "Cargando..."
                                                                                : displayYearPeriodsCount === 0
                                                                                ? "Sin periodos"
                                                                                : "Sin periodo activo"}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                            <ChevronDown className="size-3 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="start">
                                                        <div className="px-2 py-1.5 text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70">
                                                            Año escolar en visualización
                                                        </div>
                                                        {!isViewingActiveYear && activeYear && (
                                                            <>
                                                                <DropdownMenuItem
                                                                    onClick={onReturnToActiveYear}
                                                                    className="flex items-center font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15 focus:bg-emerald-500/15 mx-1 my-0.5"
                                                                >
                                                                    <RotateCcw className="size-3.5 shrink-0" />
                                                                    <div className="flex flex-col min-w-0 text-left">
                                                                        <span>Volver al año oficial ({activeYear.name})</span>
                                                                        <span className="text-[10px] opacity-75 font-normal">Restablecer ciclo activo</span>
                                                                    </div>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                            </>
                                                        )}
                                                        {years.map((y) => {
                                                            const isSelected = displayYear?.id === y.id
                                                            const isYearPeriodActive = Boolean(y.currentPeriod)
                                                            const yearPeriodsCount = y.temporality?.periods?.length ?? 0

                                                            return (
                                                                <DropdownMenuItem
                                                                    key={y.id}
                                                                    onClick={() => onSelectYear?.(y.id)}
                                                                    className="flex items-center justify-between cursor-pointer py-1.5"
                                                                >
                                                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                        <span
                                                                            className={cn(
                                                                                "size-2 rounded-full shrink-0",
                                                                                isYearPeriodActive
                                                                                    ? "bg-emerald-500"
                                                                                    : y.status === "closed"
                                                                                    ? "bg-muted-foreground"
                                                                                    : "bg-amber-500"
                                                                            )}
                                                                        />
                                                                        <div className="flex flex-col min-w-0 text-left">
                                                                            <div className="flex items-center gap-1.5">
                                                                                <span className="font-medium text-foreground">{y.name}</span>
                                                                                {y.isCurrentActive && (
                                                                                    <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-normal">
                                                                                        Oficial
                                                                                    </span>
                                                                                )}
                                                                                {y.status === "planning" && (
                                                                                    <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 font-normal">
                                                                                        Planeación
                                                                                    </span>
                                                                                )}
                                                                                {y.status === "closed" && (
                                                                                    <span className="text-[9px] px-1 py-0.2 rounded bg-muted text-muted-foreground font-normal">
                                                                                        Cerrado
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                            <span className="text-[10px] text-muted-foreground truncate">
                                                                                {y.currentPeriod
                                                                                    ? y.currentPeriod.name
                                                                                    : isPeriodsLoading
                                                                                    ? "Cargando..."
                                                                                    : yearPeriodsCount === 0
                                                                                    ? "Sin periodos definidos"
                                                                                    : "Sin periodo activo"}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    {isSelected && (
                                                                        <Check className="size-3.5 text-primary shrink-0 ml-2" />
                                                                    )}
                                                                </DropdownMenuItem>
                                                            )
                                                        })}
                                                        <DropdownMenuSeparator />
                                                        {displayYear && (
                                                            <DropdownMenuItem asChild>
                                                                <Link
                                                                    href={`/w/${nanoId}/academic/academic-years/${displayYear.id}`}
                                                                    className="cursor-pointer flex items-center gap-2 text-foreground font-normal"
                                                                >
                                                                    <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                                                    <span>Configurar año {displayYear.name}</span>
                                                                </Link>
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem asChild>
                                                            <Link
                                                                href={`/w/${nanoId}/academic/academic-years`}
                                                                className={cn(
                                                                    "cursor-pointer flex items-center gap-2 text-foreground font-normal",
                                                                    isAcademicYearsActive && "bg-muted font-medium text-foreground"
                                                                )}
                                                            >
                                                                <CalendarRange className="size-3.5 text-muted-foreground" />
                                                                <span>{t("items.academicYears", "Años escolares")}</span>
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        )}

                                        {/* Lista de items del grupo */}
                                        {!isCollapsed && (
                                            <SidebarMenu className="gap-0.5 mt-0.5">
                                                {group.items.map((item) => {
                                                    const isActive = activeItemId === item.id
                                                    const isPending = Boolean(item.pending || pendingItemsMap[item.id])
                                                    const itemHref = item.href(nanoId)
                                                    const label = t(item.labelKey, item.defaultLabel)
                                                    const IconComponent = item.icon

                                                    return (
                                                        <SidebarMenuItem key={item.id}>
                                                            <SidebarMenuButton
                                                                asChild
                                                                isActive={isActive}
                                                                className={cn(
                                                                    "cursor-pointer text-sm h-7 px-2.5 transition-colors flex items-center w-full select-none rounded-md group",
                                                                    isActive
                                                                        ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                                                                        : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                                                                )}
                                                            >
                                                                <Link
                                                                    href={itemHref}
                                                                    prefetch={true}
                                                                    aria-current={isActive ? "page" : undefined}
                                                                    className="flex items-center gap-2.5 w-full min-w-0"
                                                                >
                                                                    <IconComponent
                                                                        className={cn(
                                                                            "size-3.5 shrink-0",
                                                                            isActive
                                                                                ? "text-foreground"
                                                                                : "text-muted-foreground group-hover:text-foreground"
                                                                        )}
                                                                    />
                                                                    <span className="truncate flex-1">{label}</span>

                                                                    {/* Indicador de pendiente discreto */}
                                                                    {isPending && (
                                                                        <span
                                                                            className="size-1.5 rounded-full bg-amber-500 shrink-0"
                                                                            aria-label={t("pendingAria", "Configuración pendiente")}
                                                                            title={t("pendingAria", "Configuración pendiente")}
                                                                        />
                                                                    )}
                                                                </Link>
                                                            </SidebarMenuButton>
                                                        </SidebarMenuItem>
                                                    )
                                                })}
                                            </SidebarMenu>
                                        )}
                                    </SidebarGroup>
                                </div>
                            )
                        })}
                    </nav>
                </div>
            </div>

            {/* Botón flotante para ocultar/abrir menú lateral */}
            <div className="absolute top-2.5 left-full ml-3 -z-10 pointer-events-auto">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onToggleSidebar}
                    className="h-7 px-2 text-xs gap-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/70 border border-border/50 bg-background/90 backdrop-blur-xs rounded-md shadow-none transition-colors select-none cursor-pointer"
                    title={isOpen ? t("closeMenu", "Ocultar menú") : t("openMenu", "Abrir menú")}
                    aria-label={isOpen ? t("closeMenu", "Ocultar menú") : t("openMenu", "Abrir menú")}
                >
                    {isOpen ? (
                        <PanelLeftClose className="size-3.5" />
                    ) : (
                        <PanelLeftOpen className="size-3.5" />
                    )}
                </Button>
            </div>
        </aside>
    )
}
