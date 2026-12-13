"use client"

import React, { useEffect } from "react"
import { useSearchParams, useRouter, usePathname, useParams } from "next/navigation"
import { AcademicYearsTable } from "./academic-years-table"
import { AcademicYearTemporalityDetail } from "./academic-year-temporality-detail"

export function AcademicYearsTab() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()
    const { nanoId } = useParams<{ nanoId: string }>()

    const paramYearId = searchParams.get("yearId")

    // Si viene con el parámetro legacy ?yearId=..., redirigir a la ruta REST /academic-years/:yearId
    useEffect(() => {
        if (paramYearId && nanoId) {
            router.replace(`/w/${nanoId}/academic/academic-years/${paramYearId}`)
        }
    }, [paramYearId, nanoId, router])

    const handleSelectYear = (yearId: string) => {
        if (nanoId) {
            router.push(`/w/${nanoId}/academic/academic-years/${yearId}`)
        } else {
            const clean = pathname.replace(/\/+$/, "")
            router.push(`${clean}/${yearId}`)
        }
    }

    if (paramYearId) {
        return (
            <AcademicYearTemporalityDetail
                yearId={paramYearId}
                onBack={() => {
                    if (nanoId) {
                        router.push(`/w/${nanoId}/academic/academic-years`)
                    } else {
                        router.push(pathname)
                    }
                }}
            />
        )
    }

    return (
        <AcademicYearsTable
            onConfigureTemporality={handleSelectYear}
        />
    )
}
