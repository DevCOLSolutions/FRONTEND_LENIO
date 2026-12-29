"use client"

import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { CapacitySeatsTab } from "@/components/application/settings/institutional/capacity-seats-tab"
import { useSchoolTeachers } from "@/hooks/academic/use-school-teachers"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export default function AcademicSeatsPage() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const { nanoId } = useParams<{ nanoId: string }>()
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || nanoId || ""

    // Una invitación pendiente también ocupa un cupo.
    const { seats } = useSchoolTeachers()
    const seatPercentage = Math.min(100, Math.round((seats.taken / seats.max) * 100))
    const isTrial = (activeWorkspace?.subscriptionStatus ?? "").toLowerCase() === "trialing" || true
    const trialDays = activeWorkspace?.trialDaysRemaining ?? 15

    return (
        <AcademicPageWrapper tabId="seats">
            <CapacitySeatsTab
                maxSeats={seats.max}
                membersCount={seats.taken}
                availableSeats={seats.free}
                seatPercentage={seatPercentage}
                trialDays={trialDays}
                isTrial={isTrial}
                wsId={wsId}
                slug={activeWorkspace?.slug || ""}
            />
        </AcademicPageWrapper>
    )
}
