import ClassDetailContainer from "@/components/application/classes/details/class-detail-container"

export default async function Page({
    params,
}: {
    params: Promise<{ nanoId: string; claseId: string }>
}) {
    const { claseId } = await params

    return (
        <div className="h-full">
            <ClassDetailContainer nanoId={claseId} />
        </div>
    )
}