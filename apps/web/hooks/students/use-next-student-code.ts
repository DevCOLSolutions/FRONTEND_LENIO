"use client"

import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { NextStudentCodeData, NextStudentCodeResponse } from "@/types/student"

export interface UseNextStudentCodeOptions {
    prefix?: string
    workspaceId?: string
}

/**
 * Consulta directa a la API para obtener la información del siguiente código correlativo.
 */
export async function getNextStudentCode(
    workspaceIdOrOptions?: string | UseNextStudentCodeOptions,
    prefixArg?: string
): Promise<NextStudentCodeData> {
    let workspaceId: string | undefined
    let prefix: string | undefined

    if (typeof workspaceIdOrOptions === "object" && workspaceIdOrOptions !== null) {
        workspaceId = workspaceIdOrOptions.workspaceId
        prefix = workspaceIdOrOptions.prefix
    } else {
        workspaceId = workspaceIdOrOptions
        prefix = prefixArg
    }

    const endpoint = prefix
        ? `${ENDPOINTS.students.nextCode}?prefix=${encodeURIComponent(prefix)}`
        : ENDPOINTS.students.nextCode

    const res = await apiClient.get<NextStudentCodeResponse | { data: NextStudentCodeData } | NextStudentCodeData>(
        endpoint,
        {
            workspaceId,
            headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
        }
    )

    if (res && typeof res === "object" && "data" in res && res.data) {
        return res.data
    }
    return res as NextStudentCodeData
}

/**
 * Hook de React Query para obtener y sincronizar en tiempo real el próximo código de estudiante.
 */
export function useNextStudentCode(
    prefixOrOptions?: string | UseNextStudentCodeOptions,
    workspaceIdOverride?: string
) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    let prefix: string | undefined
    let explicitWsId: string | undefined

    if (typeof prefixOrOptions === "string") {
        prefix = prefixOrOptions
        explicitWsId = workspaceIdOverride
    } else if (prefixOrOptions && typeof prefixOrOptions === "object") {
        prefix = prefixOrOptions.prefix
        explicitWsId = prefixOrOptions.workspaceId ?? workspaceIdOverride
    } else {
        explicitWsId = workspaceIdOverride
    }

    const workspaceId =
        explicitWsId ??
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        activeWorkspace?.id

    const queryKey = prefix
        ? ["students", "next-code", workspaceId, prefix]
        : ["students", "next-code", workspaceId]

    const query = useQuery<NextStudentCodeData>({
        queryKey,
        queryFn: () => getNextStudentCode(workspaceId, prefix),
        enabled: Boolean(workspaceId),
        staleTime: 0, // Siempre obtener datos frescos del backend
        refetchOnMount: "always",
    })

    return {
        ...query,
        nextStudentCode: query.data?.nextStudentCode,
        prefix: query.data?.prefix,
        nextNumber: query.data?.nextNumber,
        totalStudents: query.data?.totalStudents,
        hasConfiguredCode: query.data?.hasConfiguredCode ?? false,
    }
}
