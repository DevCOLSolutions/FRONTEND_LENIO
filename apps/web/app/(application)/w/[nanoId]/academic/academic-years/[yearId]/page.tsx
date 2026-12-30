"use client"

import { useParams, useRouter } from "next/navigation"
import { Calendar } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AcademicYearTemporalityDetail } from "@/components/application/academic/academic-years/academic-year-temporality-detail"
import { YearReadinessCard } from "@/components/application/academic/academic-years/year-readiness-card"

export default function AcademicYearDetailPage() {
    const { nanoId, yearId } = useParams<{ nanoId: string; yearId: string }>()
    const router = useRouter()

    return (
        <AcademicPageWrapper
            tabId="academic-years"
            actions={
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/w/${nanoId}/calendar?view=academic&yearId=${yearId}`)}
                    className="h-8 text-xs gap-1.5 shrink-0 cursor-pointer hover:border-primary hover:text-primary transition-colors"
                    title="Ver calendario anual con periodos, recesos y eventos"
                >
                    <Calendar className="size-3.5 text-muted-foreground" />
                    <span>Ver calendario académico</span>
                </Button>
            }
        >
            <YearReadinessCard yearId={yearId} nanoId={nanoId} />
            <AcademicYearTemporalityDetail
                yearId={yearId}
                onBack={() => router.push(`/w/${nanoId}/academic/academic-years`)}
            />
        </AcademicPageWrapper>
    )
}
