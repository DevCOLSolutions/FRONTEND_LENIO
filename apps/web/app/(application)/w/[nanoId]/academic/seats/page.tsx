"use client"

import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { CapacitySeatsTab } from "@/components/application/settings/institutional/capacity-seats-tab"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export default function AcademicSeatsPage() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const { nanoId } = useParams<{ nanoId: string }>()
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || nanoId || ""

    const maxSeats = activeWorkspace?.maxSeats ?? 5
    const membersCount = activeWorkspace?.membersCount ?? 1
    const availableSeats = Math.max(0, maxSeats - membersCount)
    const seatPercentage = Math.min(100, Math.round((membersCount / (maxSeats || 1)) * 100))
    const isTrial = (activeWorkspace?.subscriptionStatus ?? "").toLowerCase() === "trialing" || true
    const trialDays = activeWorkspace?.trialDaysRemaining ?? 15

    return (
        <AcademicPageWrapper tabId="seats">
            <CapacitySeatsTab
                maxSeats={maxSeats}
                membersCount={membersCount}
                availableSeats={availableSeats}
                seatPercentage={seatPercentage}
                trialDays={trialDays}
                isTrial={isTrial}
                wsId={wsId}
                slug={activeWorkspace?.slug || ""}
            />
        </AcademicPageWrapper>
    )
}
