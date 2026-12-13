import { redirect } from "next/navigation"
import Link from "next/link"
import { Calendar } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AcademicYearsTab } from "@/components/application/academic/academic-years/academic-years-tab"

interface AcademicYearsPageProps {
    params: Promise<{ nanoId: string }>
    searchParams: Promise<{ yearId?: string }>
}

export default async function AcademicYearsPage({ params, searchParams }: AcademicYearsPageProps) {
    const { nanoId } = await params
    const { yearId } = await searchParams

    if (yearId && nanoId) {
        redirect(`/w/${nanoId}/academic/academic-years/${yearId}`)
    }

    return (
        <AcademicPageWrapper
            tabId="academic-years"
            actions={
                <Link href={`/w/${nanoId}/calendar?view=academic`}>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs gap-1.5 shrink-0 cursor-pointer hover:border-primary hover:text-primary transition-colors"
                        title="Ver calendario anual con periodos, recesos y eventos"
                    >
                        <Calendar className="size-3.5 text-muted-foreground" />
                        <span>Ver calendario académico</span>
                    </Button>
                </Link>
            }
        >
            <AcademicYearsTab />
        </AcademicPageWrapper>
    )
}
