import { redirect } from "next/navigation"

export default async function AgendaPage({
  params,
}: {
  params: Promise<{ nanoId: string }>
}) {
  const { nanoId } = await params
  redirect(`/w/${nanoId}/calendar`)
}
