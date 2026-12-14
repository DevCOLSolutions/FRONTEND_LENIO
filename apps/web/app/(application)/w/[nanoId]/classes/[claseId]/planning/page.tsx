"use client"

import { useClaseStore } from "@/store/class-store"
import { PlanningContainer } from "@/components/application/classes/details/planning/planning-container"

export default function ClassPlanningPage() {
    const clase = useClaseStore((s) => s.active)
    if (!clase) return null
    return <PlanningContainer clase={clase} />
}
