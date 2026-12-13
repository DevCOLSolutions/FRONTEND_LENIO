import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { Workspace } from "@/types/workspace"
import { useWorkspaceStore } from "@/store/workspace-store"
import { sileo } from "sileo"

export interface UpdateWorkspacePayload {
    name?: string
    description?: string | null
    logoUrl?: string | null
    country?: string | null
    timezone?: string | null
    currency?: string | null
    language?: string | null
    educationalLevel?: number | null
    institutionName?: string | null
    institutionType?: string | null
    website?: string | null
    contactEmail?: string | null
    contactName?: string | null
    contactPhone?: string | null
    paletteId?: string | null
    iconId?: string | null
    daneCode?: string | null
    nit?: string | null
    address?: string | null
    city?: string | null
    department?: string | null
    calendar?: string | null
    schedule?: string | null
    campus?: string | null
    educationalLevels?: string[] | null
}

export function useUpdateWorkspace() {
    const queryClient = useQueryClient()
    const active = useWorkspaceStore((s) => s.active)
    const setActive = useWorkspaceStore((s) => s.setActive)
    const all = useWorkspaceStore((s) => s.all)
    const setAll = useWorkspaceStore((s) => s.setAll)

    return useMutation({
        mutationFn: async ({
            publicId,
            payload,
        }: {
            publicId: string
            payload: UpdateWorkspacePayload
        }) => {
            const res = await apiClient.put<any>(`/workspaces/${publicId}`, payload)
            const rawWs = ("workspace" in res ? res.workspace : res) as any

            const updatedWs: Workspace = {
                ...(active || {}),
                ...rawWs,
                name: payload.name ?? rawWs.name ?? active?.name,
                description: payload.description !== undefined ? payload.description : (rawWs.description ?? active?.description),
                paletteId: payload.paletteId ?? rawWs.paletteId ?? active?.paletteId,
                iconId: payload.iconId ?? rawWs.iconId ?? active?.iconId,
                logoUrl: payload.logoUrl !== undefined ? payload.logoUrl : (rawWs.logoUrl ?? active?.logoUrl),
                institutionName: payload.institutionName !== undefined ? payload.institutionName : (rawWs.institutionName ?? active?.institutionName),
                educationalLevel: payload.educationalLevel !== undefined ? String(payload.educationalLevel) : active?.educationalLevel,
                daneCode: payload.daneCode !== undefined ? payload.daneCode : (rawWs.daneCode ?? active?.daneCode),
                nit: payload.nit !== undefined ? payload.nit : (rawWs.nit ?? active?.nit),
                address: payload.address !== undefined ? payload.address : (rawWs.address ?? active?.address),
                city: payload.city !== undefined ? payload.city : (rawWs.city ?? active?.city),
                department: payload.department !== undefined ? payload.department : (rawWs.department ?? active?.department),
                country: payload.country !== undefined ? payload.country : (rawWs.country ?? active?.country),
                contactName: payload.contactName !== undefined ? payload.contactName : (rawWs.contactName ?? active?.contactName),
                contactEmail: payload.contactEmail !== undefined ? payload.contactEmail : (rawWs.contactEmail ?? active?.contactEmail),
                contactPhone: payload.contactPhone !== undefined ? payload.contactPhone : (rawWs.contactPhone ?? active?.contactPhone),
                website: payload.website !== undefined ? payload.website : (rawWs.website ?? active?.website),
                calendar: payload.calendar !== undefined ? payload.calendar : (rawWs.calendar ?? active?.calendar),
                schedule: payload.schedule !== undefined ? payload.schedule : (rawWs.schedule ?? active?.schedule),
                campus: payload.campus !== undefined ? payload.campus : (rawWs.campus ?? active?.campus),
                educationalLevels: payload.educationalLevels !== undefined ? payload.educationalLevels : (rawWs.educationalLevels ?? active?.educationalLevels),
            }

            return updatedWs
        },
        onSuccess: (updatedWs) => {
            setActive(updatedWs)
            const updatedAll = all.map((w) =>
                w.publicId === updatedWs.publicId || w.nanoId === updatedWs.nanoId ? updatedWs : w
            )
            setAll(updatedAll)

            queryClient.invalidateQueries({ queryKey: ["workspaces"] })
            queryClient.invalidateQueries({ queryKey: ["workspace", updatedWs.publicId] })
            queryClient.invalidateQueries({ queryKey: ["workspace", updatedWs.nanoId] })
        },
        onError: (err: any) => {
            console.error("Error updating workspace:", err)
            sileo.error({
                title: "Error al actualizar espacio",
                description: err?.message || "No fue posible guardar los cambios en el espacio de trabajo.",
            })
        },
    })
}
