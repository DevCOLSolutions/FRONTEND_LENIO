"use client"

import { useWorkspaceStore } from "@/store/workspace-store"
import { ClassScheduleSettingsCard } from "./class-schedule-settings-card"
import { NonSchoolDaysSection } from "./non-school-days-section"

interface ClassCalendarSettingsProps {
    academicYearId: string
    startDate: string
    endDate: string
    isClosed: boolean
}

/** Horario de las clases y días sin clase del colegio, dentro del detalle del año escolar. */
export function ClassCalendarSettings({ academicYearId, startDate, endDate, isClosed }: ClassCalendarSettingsProps) {
    const role = (useWorkspaceStore((s) => s.active?.myRole) ?? "").toLowerCase()
    const isOwnerOrAdmin = role === "owner" || role === "admin"

    return (
        <div className="space-y-6">
            <ClassScheduleSettingsCard canEdit={isOwnerOrAdmin} />
            <NonSchoolDaysSection
                academicYearId={academicYearId}
                yearStartDate={startDate}
                yearEndDate={endDate}
                canEdit={isOwnerOrAdmin && !isClosed}
            />
        </div>
    )
}
