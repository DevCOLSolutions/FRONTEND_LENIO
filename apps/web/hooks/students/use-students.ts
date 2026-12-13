"use client"

import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { PagedResult } from "@/types/academic-hierarchy"
import { StudentResponse } from "@/types/student"

export interface UseStudentsParams {
    pageNumber?: number
    pageSize?: number
    search?: string
    sortBy?: "code" | "name" | "createdAt"
    sortDirection?: "asc" | "desc"
    activeOnly?: boolean
    academicYear?: number
    workspaceId?: string
}

export function useStudents(params: UseStudentsParams = {}) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const workspaceId =
        params.workspaceId ??
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        activeWorkspace?.id

    const pageNumber = params.pageNumber ?? 1
    const pageSize = params.pageSize ?? 10
    const search = params.search?.trim()
    const sortBy = params.sortBy
    const sortDirection = params.sortDirection
    const activeOnly = params.activeOnly
    const academicYear = params.academicYear

    return useQuery<PagedResult<StudentResponse>>({
        queryKey: [
            "students",
            workspaceId,
            pageNumber,
            pageSize,
            search,
            sortBy,
            sortDirection,
            activeOnly,
            academicYear,
        ],
        queryFn: async () => {
            const emptyResult: PagedResult<StudentResponse> = {
                items: [],
                pageNumber,
                pageSize,
                totalCount: 0,
                totalPages: 0,
                hasPreviousPage: false,
                hasNextPage: false,
                nextStudentCode: undefined,
            }

            if (!workspaceId) return emptyResult

            const queryParams: Record<string, string> = {
                pageNumber: String(pageNumber),
                pageSize: String(pageSize),
            }

            if (search) queryParams.search = search
            if (sortBy) queryParams.sortBy = sortBy
            if (sortDirection) queryParams.sortDirection = sortDirection
            if (activeOnly !== undefined) queryParams.activeOnly = String(activeOnly)
            if (academicYear) queryParams.academicYear = String(academicYear)

            const res = await apiClient.get<any>(ENDPOINTS.students.list, {
                params: queryParams,
                workspaceId,
                headers: {
                    "X-Workspace-Id": workspaceId,
                },
            })

            const data = res?.data ?? res
            if (data && typeof data === "object" && "items" in data && Array.isArray(data.items)) {
                return data as PagedResult<StudentResponse>
            }

            return emptyResult
        },
        enabled: Boolean(workspaceId),
    })
}
