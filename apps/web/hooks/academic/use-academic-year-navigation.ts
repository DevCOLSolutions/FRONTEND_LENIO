"use client"

import { useMemo, useCallback } from "react"
import { useParams, usePathname, useRouter } from "next/navigation"
import { useAcademicYears } from "./use-academic-years"
import type { AcademicYear } from "@/types/academic-year"

export function useAcademicYearNavigation() {
    const params = useParams()
    const pathname = usePathname()
    const router = useRouter()

    const segments = useMemo(() => (pathname || "").split("/").filter(Boolean), [pathname])
    const nanoId = (params?.nanoId as string) || (segments[0] === "w" ? segments[1] : "")
    const routeYearId = (params?.yearId as string) || undefined

    const {
        years,
        activeYear,
        selectedYear,
        setSelectedYearId,
        getYearById,
        hasActiveYear,
        isLoading,
        isPeriodsLoading,
    } = useAcademicYears()

    // Detectar si la URL actual es la vista de detalle de un año específico
    const academicYearsIdx = segments.findIndex(
        (s) => s === "academic-years" || s === "temporality"
    )
    const yearIdFromPath =
        academicYearsIdx !== -1 && segments.length > academicYearsIdx + 1
            ? segments[academicYearsIdx + 1]
            : undefined

    const currentRouteYearId = routeYearId || yearIdFromPath
    const isYearDetailPage = Boolean(currentRouteYearId)
    const isGeneralYearsPage =
        segments.includes("academic-years") && !isYearDetailPage

    // El año que efectivamente se está visualizando en este momento
    const viewingYear = useMemo<AcademicYear | null>(() => {
        if (currentRouteYearId) {
            return (
                getYearById(currentRouteYearId) ||
                years.find((y) => y.id === currentRouteYearId || y.name === currentRouteYearId) ||
                null
            )
        }
        return selectedYear ?? activeYear ?? null
    }, [currentRouteYearId, getYearById, years, selectedYear, activeYear])

    const isViewingActiveYear = Boolean(
        viewingYear && activeYear && viewingYear.id === activeYear.id
    )

    // Función unificada para seleccionar/cambiar de año
    const handleSelectYear = useCallback(
        (newYearId: string) => {
            setSelectedYearId(newYearId)

            if (isYearDetailPage && nanoId) {
                router.push(`/w/${nanoId}/academic/academic-years/${newYearId}`)
            }
        },
        [isYearDetailPage, nanoId, router, setSelectedYearId]
    )

    // Volver al año oficial activo en un solo clic
    const handleReturnToActiveYear = useCallback(() => {
        if (!activeYear) return
        setSelectedYearId(activeYear.id)
        if (isYearDetailPage && nanoId) {
            router.push(`/w/${nanoId}/academic/academic-years/${activeYear.id}`)
        }
    }, [activeYear, isYearDetailPage, nanoId, router, setSelectedYearId])

    return {
        nanoId,
        years,
        activeYear,
        selectedYear,
        viewingYear,
        isViewingActiveYear,
        isYearDetailPage,
        isGeneralYearsPage,
        hasActiveYear,
        isLoading,
        isPeriodsLoading,
        handleSelectYear,
        handleReturnToActiveYear,
    }
}
