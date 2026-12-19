import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { ClassDto, CreateClassDto, mapClassDtoToClase } from "@/types/classes"

import { useParams } from "next/navigation"

export function useCreateClass() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    return useMutation({
        mutationFn: async (payload: CreateClassDto) => {
            const currentActive = useWorkspaceStore.getState().active
            const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
            const urlWsId = urlMatch ? urlMatch[1] : undefined

            const effectiveWorkspaceId =
                routeParams?.nanoId ??
                currentActive?.publicId ??
                currentActive?.nanoId ??
                currentActive?.id ??
                activeWorkspace?.publicId ??
                activeWorkspace?.nanoId ??
                urlWsId

            const raw: any = await apiClient.post("/classes", payload, {
                workspaceId: effectiveWorkspaceId,
            })

            let dtoObj: any = raw
            if (raw && typeof raw === "object" && "data" in raw && raw.data !== undefined) {
                dtoObj = raw.data
            }

            let resolvedClassId = ""
            if (typeof dtoObj === "string") {
                resolvedClassId = dtoObj
            } else if (dtoObj && typeof dtoObj === "object") {
                resolvedClassId = dtoObj.id || dtoObj.classId || dtoObj.claseId || dtoObj.publicId || dtoObj.nanoId || ""
            } else if (typeof raw === "string") {
                resolvedClassId = raw
            }

            const mapped = mapClassDtoToClase(dtoObj || raw)
            if (resolvedClassId) {
                mapped.id = resolvedClassId
                mapped.nanoId = resolvedClassId
                mapped.codigo = mapped.codigo || resolvedClassId
            }
            if (effectiveWorkspaceId && !mapped.workspaceId) {
                mapped.workspaceId = effectiveWorkspaceId
            }

            return mapped
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            // El año escolar cuenta sus clases: sin esto, «Eliminar año» seguiría apagado con un número viejo.
            queryClient.invalidateQueries({ queryKey: ["academic-years"] })
            // Crear una clase crea su carpeta en el repositorio.
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
        },
    })
}
