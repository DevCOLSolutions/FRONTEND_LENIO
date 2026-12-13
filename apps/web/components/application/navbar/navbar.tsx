"use client"

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"
import { useWorkspaceStore } from '@/store/workspace-store'
import { usePathname, useSearchParams } from 'next/navigation'
import { routeLabels } from '@/lib/breadcrumbs'
import AvatarOptions from './avatar-options'
import { Button } from '@workspace/ui/components/button'
import { AppNavbar, NavbarSearch } from '@workspace/ui/components/app-navbar'
import { Bell } from 'lucide-react'
import { AcademicYearChip } from './academic-year-chip'
import { useClaseStore } from '@/store/class-store'
import { useCourseStore } from '@/store/course-store'
import { useCourseGroupDetail } from '@/hooks/academic/use-academic-hierarchy'
import { useAcademicYears } from '@/hooks/academic/use-academic-years'
import { useAcademicYearNavigation } from '@/hooks/academic/use-academic-year-navigation'

function Navbar() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const queryYearId = searchParams.get("yearId")

    // /w/f6as5a1/repositorio → ["w", "f6as5a1", "repositorio"]
    const segments = pathname.split("/").filter(Boolean)

    // quita "w" y el nanoId, deja solo las secciones
    const sections = segments.slice(2)
    const activeClase = useClaseStore((s) => s.active)

    // Detección de curso escolar (jerarquía pedagógica)
    const courseIdx = segments.indexOf("course")
    const courseId = courseIdx !== -1 && segments.length > courseIdx + 1 ? segments[courseIdx + 1] : undefined
    const { data: courseDetail } = useCourseGroupDetail(courseId)
    const activeCourseStore = useCourseStore((s) => s.active)
    const activeCourse =
        activeCourseStore && (activeCourseStore.id === courseId || activeCourseStore.publicId === courseId)
            ? activeCourseStore
            : courseDetail

    const {
        years,
        activeYear: activeAcademicYear,
        viewingYear: displayNavYear,
        isLoading: isYearsLoading,
        isPeriodsLoading,
    } = useAcademicYearNavigation()
    const { getYearById } = useAcademicYears()
    const yearIdFromUrl = segments.findIndex((s) => s === "academic-years" || s === "temporality") !== -1 && segments.length > segments.findIndex((s) => s === "academic-years" || s === "temporality") + 1
        ? segments[segments.findIndex((s) => s === "academic-years" || s === "temporality") + 1]
        : undefined
    const currentNavYear = displayNavYear

    const getLabel = (segment: string) => {
        // Ocultar el segmento técnico intermedio "course"
        if (segment === "course") {
            return null
        }

        // Si es el ID del curso escolar, mostrar el nombre del curso
        if (courseId && segment === courseId) {
            if (activeCourse?.name) {
                return activeCourse.name
            }
            return null
        }

        // Si es el ID de un año académico en la ruta /academic-years/:yearId
        if (yearIdFromUrl && segment === yearIdFromUrl) {
            if (currentNavYear?.name) {
                return currentNavYear.name
            }
            const foundYear = years.find((y) => y.id === segment)
            if (foundYear?.name) {
                return foundYear.name
            }
            if (typeof window !== "undefined") {
                const saved = localStorage.getItem(`lenio_temporality_${segment}`)
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved)
                        if (parsed?.academicYear) return String(parsed.academicYear)
                    } catch {}
                }
            }
            return null
        }

        // si parece un nanoId (no está en routeLabels) y hay clase activa o año académico
        if (!routeLabels[segment]) {
            if (activeClase && segment === activeClase.nanoId) {
                return activeClase.nombre
            }
            const matchingYear = years.find((y) => y.id === segment)
            if (matchingYear?.name) {
                return matchingYear.name
            }
            return null // no mostrar nada hasta tener el nombre
        }
        return routeLabels[segment]
    }

    const wsTypeStr = String(activeWorkspace?.type ?? "").toLowerCase()
    const isInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (activeWorkspace?.type as unknown) === 2
    const activeId = activeWorkspace?.nanoId || activeWorkspace?.publicId || activeWorkspace?.slug || segments[1]
    const rawSections = sections.length === 0 ? ["inicio"] : sections
    const visibleCrumbs = rawSections
        .map((section, index) => {
            const label = getLabel(section)
            if (!label) return null
            const href = `/w/${activeId}/${sections.slice(0, index + 1).join("/")}`
            return { section, label, href }
        })
        .filter((crumb): crumb is { section: string; label: string; href: string } => crumb !== null)

    // Si viene con query parameter ?yearId=... y no está en los segmentos del pathname
    if (!yearIdFromUrl && queryYearId && (sections.includes("academic-years") || sections.includes("temporality"))) {
        const queryYear = getYearById(queryYearId) || years.find((y) => y.id === queryYearId)
        if (queryYear?.name) {
            visibleCrumbs.push({
                section: queryYearId,
                label: queryYear.name,
                href: `/w/${activeId}/academic/academic-years/${queryYearId}`,
            })
        }
    }

    return (
        <AppNavbar
            brand={
                <Link
                    href={activeWorkspace?.nanoId ? `/w/${activeWorkspace.nanoId}` : "/"}
                    className="flex items-center gap-2 select-none"
                    prefetch={true}
                >
                    <Image src="/LogoLenioSVG.svg" alt="" width={28} height={28} />
                    <span className="font-heading text-lg font-bold tracking-tight">Lenio</span>
                </Link>
            }
            start={
                <Breadcrumb className="min-w-0">
                    <BreadcrumbList className="flex-nowrap">
                        {visibleCrumbs.map((crumb, index) => {
                            const isLast = index === visibleCrumbs.length - 1

                            return (
                                <React.Fragment key={crumb.section}>
                                    {index > 0 && <BreadcrumbSeparator />}
                                    <BreadcrumbItem className="min-w-0">
                                        {isLast ? (
                                            <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink href={crumb.href} className="truncate">
                                                {crumb.label}
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                </React.Fragment>
                            )
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            }
            center={<NavbarSearch placeholder="Buscar" />}
            end={
                <>
                    {isInstitutional && (
                        <AcademicYearChip
                            isLoading={isYearsLoading}
                            isPeriodsLoading={isPeriodsLoading}
                            year={activeAcademicYear}
                        />
                    )}
                    <Button variant="ghost" size="icon" aria-label="Notificaciones">
                        <Bell />
                    </Button>
                    <AvatarOptions />
                </>
            }
        />
    )
}

export default Navbar
