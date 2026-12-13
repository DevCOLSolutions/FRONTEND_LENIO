import BuilderContainer from "@/components/application/builderTemplates/builder/builder-container"

interface PageProps {
    params: Promise<{ templateNanoId: string }>
}

export default async function Page({ params }: PageProps) {
    const { templateNanoId } = await params
    return <BuilderContainer templateNanoId={templateNanoId} />
}