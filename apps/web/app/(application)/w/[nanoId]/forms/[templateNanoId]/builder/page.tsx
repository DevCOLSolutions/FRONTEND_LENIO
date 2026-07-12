import BuilderContainer from "@/components/application/builderTemplates/builder/builder-container"

export default function Page({ params }: { params: { templateNanoId: string } }) {
    return <BuilderContainer templateNanoId={params.templateNanoId} />
}