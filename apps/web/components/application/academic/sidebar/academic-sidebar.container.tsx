"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react"
import { useParams, usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAcademicYearNavigation } from "@/hooks/academic/use-academic-year-navigation"
import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { useYearReadiness } from "@/hooks/academic/use-year-readiness"
import { pendingMenuItems } from "@/lib/academic/year-readiness"
import {
    ACADEMIC_SIDEBAR_CONFIG,
    AcademicSidebarGroupId,
    AcademicSidebarItemId,
} from "./academic-sidebar.types"
import {
    AcademicSidebarPresentational,
    AcademicActiveYearInfo,
} from "./academic-sidebar.presentational"

const SESSION_STORAGE_COLLAPSED_KEY = "lenio_academic_sidebar_collapsed_groups"
const SESSION_STORAGE_OPEN_KEY = "lenio_academic_sidebar_open"

function getInitialCollapsed(): Record<AcademicSidebarGroupId, boolean> {
    if (typeof window === "undefined") {
        return { institution: false, academic_year: false }
    }
    try {
        const saved = sessionStorage.getItem(SESSION_STORAGE_COLLAPSED_KEY)
        if (saved) {
            return JSON.parse(saved)
        }
    } catch {
        // Fallback en caso de error de sessionStorage
    }
    return { institution: false, academic_year: false }
}

function getInitialIsOpen(): boolean {
    if (typeof window === "undefined") return true
    try {
        const saved = sessionStorage.getItem(SESSION_STORAGE_OPEN_KEY)
        if (saved !== null) {
            return saved === "true"
        }
    } catch {
        // Fallback en caso de error de sessionStorage
    }
    return true
}

export function AcademicSidebarContainer() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const pathname = usePathname()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const t = useTranslations("academicSidebar")

    // Estado de apertura del panel lateral persistido en sessionStorage
    const [isOpen, setIsOpen] = useState(true)

    // Estado de grupos colapsados persistido en sessionStorage
    const [collapsedGroups, setCollapsedGroups] = useState<Record<AcademicSidebarGroupId, boolean>>({
        institution: false,
        academic_year: false,
    })

    // Sincronizar estado inicial al montar desde sessionStorage
    useEffect(() => {
        setIsOpen(getInitialIsOpen())
        setCollapsedGroups(getInitialCollapsed())
    }, [])

    const toggleSidebar = useCallback(() => {
        setIsOpen((prev) => {
            const next = !prev
            try {
                sessionStorage.setItem(SESSION_STORAGE_OPEN_KEY, String(next))
            } catch {
                // Ignore
            }
            return next
        })
    }, [])

    const toggleGroup = useCallback((groupId: AcademicSidebarGroupId) => {
        setCollapsedGroups((prev) => {
            const next = { ...prev, [groupId]: !prev[groupId] }
            try {
                sessionStorage.setItem(SESSION_STORAGE_COLLAPSED_KEY, JSON.stringify(next))
            } catch {
                // Ignore
            }
            return next
        })
    }, [])

    // Hook unificado de navegación y estado de años lectivos
    const {
        years,
        activeYear,
        viewingYear: displayYear,
        isViewingActiveYear,
        isLoading: isYearsLoading,
        isPeriodsLoading,
        handleSelectYear,
        handleReturnToActiveYear,
    } = useAcademicYearNavigation()

    const canManageAcademics = useSchoolPermission("ManageAcademics")
    const groups = useMemo(
        () => ACADEMIC_SIDEBAR_CONFIG.map((g) => ({ ...g, items: g.items.filter((i) => canManageAcademics || !i.academicsOnly) })),
        [canManageAcademics]
    )

    // El menú señala dónde falta algo por organizar en el año.
    const { data: readiness } = useYearReadiness(displayYear)

    // Cálculo del estado activo según pathname limpio sin query params
    const cleanPath = useMemo(() => {
        return ((pathname || "").split("?")[0] ?? "").replace(/\/+$/, "")
    }, [pathname])

    const activeItemId = useMemo<AcademicSidebarItemId | null>(() => {
        if (!nanoId) return null

        if (
            cleanPath.startsWith(`/w/${nanoId}/academic/courses`) ||
            cleanPath.startsWith(`/w/${nanoId}/academic/grades/course`)
        ) {
            return "courses_groups"
        }

        for (const group of ACADEMIC_SIDEBAR_CONFIG) {
            for (const item of group.items) {
                const targetHref = item.href(nanoId)
                const matches = [targetHref, ...(item.matchPaths ? item.matchPaths(nanoId) : [])]

                const isMatch = matches.some((m) => cleanPath === m || cleanPath.startsWith(`${m}/`))

                if (isMatch) {
                    return item.id
                }
            }
        }

        // Si la ruta es /grades y no coincidió antes, activar 'grades_levels'
        if (cleanPath.startsWith(`/w/${nanoId}/academic/grades`)) {
            return "grades_levels"
        }

        return null
    }, [nanoId, cleanPath])

    // Información del año en visualización para el badge
    const activeYearInfo = useMemo<AcademicActiveYearInfo | null>(() => {
        if (!displayYear) return null

        let statusLabel = "Activo"
        try {
            if (displayYear.status === "planning") {
                statusLabel = t("badges.inPlanning")
            } else if (displayYear.status === "closed") {
                statusLabel = t("badges.closed")
            } else {
                statusLabel = t("badges.active")
            }
        } catch {
            statusLabel =
                displayYear.status === "planning"
                    ? "En planeación"
                    : displayYear.status === "closed"
                    ? "Cerrado"
                    : "Activo"
        }

        return {
            name: displayYear.name,
            status: displayYear.status,
            statusLabel,
        }
    }, [displayYear, t])

    // Función segura de traducción con fallback
    const translate = useCallback(
        (key: string, fallback?: string): string => {
            try {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const val = t(key as any)
                return typeof val === "string" ? val : fallback || key
            } catch {
                return fallback || key
            }
        },
        [t]
    )

    const isAcademicYearsActive = useMemo(() => {
        if (!nanoId) return false
        return (
            cleanPath.startsWith(`/w/${nanoId}/academic/academic-years`) ||
            cleanPath.startsWith(`/w/${nanoId}/academic/temporality`)
        )
    }, [nanoId, cleanPath])

    return (
        <AcademicSidebarPresentational
            groups={groups}
            activeItemId={activeItemId}
            nanoId={nanoId || ""}
            activeYearInfo={activeYearInfo}
            hasActiveYear={Boolean(activeYear)}
            pendingItemsMap={pendingMenuItems(readiness)}
            collapsedGroups={collapsedGroups}
            onToggleGroup={toggleGroup}
            isOpen={isOpen}
            onToggleSidebar={toggleSidebar}
            years={years}
            selectedYear={displayYear}
            activeYear={activeYear}
            isViewingActiveYear={isViewingActiveYear}
            isLoading={isYearsLoading}
            isPeriodsLoading={isPeriodsLoading}
            isAcademicYearsActive={isAcademicYearsActive}
            onSelectYear={handleSelectYear}
            onReturnToActiveYear={handleReturnToActiveYear}
            t={translate}
        />
    )
}
