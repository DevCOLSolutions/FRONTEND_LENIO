import { SchoolYearDetail } from "@/components/application/academic/school-years/school-year-detail"

export default async function SchoolYearDetailPage({ params }: { params: Promise<{ yearId: string }> }) {
    const { yearId } = await params
    return <SchoolYearDetail yearId={yearId} />
}
