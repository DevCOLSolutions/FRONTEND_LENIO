import { PlanFillContainer } from "@/components/application/classes/details/planning/plan-fill-container"

export default async function PlanFillPage({ params }: { params: Promise<{ planId: string }> }) {
    const { planId } = await params
    return <PlanFillContainer planId={planId} />
}
