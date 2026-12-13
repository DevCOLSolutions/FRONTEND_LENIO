import { redirect } from "next/navigation"

interface AcademicIndexPageProps {
    params: Promise<{ nanoId: string }>
}

export default async function AcademicIndexPage({ params }: AcademicIndexPageProps) {
    const { nanoId } = await params
    redirect(`/w/${nanoId}/academic/institution`)
}
