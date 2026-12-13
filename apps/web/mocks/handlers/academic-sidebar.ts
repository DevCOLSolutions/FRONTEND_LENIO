import { http, HttpResponse } from "msw"

export interface AcademicSidebarPendingResponse {
    workspaceId: string
    pendingItemIds: string[]
}

export const academicSidebarHandlers = [
    http.get("/api/v1/workspaces/:workspaceId/academic/sidebar-pending", ({ params }) => {
        const { workspaceId } = params
        const mockPendingItemIds: string[] = ["academic_years", "workload"]

        return HttpResponse.json<AcademicSidebarPendingResponse>({
            workspaceId: String(workspaceId),
            pendingItemIds: mockPendingItemIds,
        })
    }),
    http.get("/workspaces/:workspaceId/academic/sidebar-pending", ({ params }) => {
        const { workspaceId } = params
        const mockPendingItemIds: string[] = ["academic_years", "workload"]

        return HttpResponse.json<AcademicSidebarPendingResponse>({
            workspaceId: String(workspaceId),
            pendingItemIds: mockPendingItemIds,
        })
    }),
    http.get("/api/workspaces/:workspaceId/academic/sidebar-pending", ({ params }) => {
        const { workspaceId } = params
        const mockPendingItemIds: string[] = ["academic_years", "workload"]

        return HttpResponse.json<AcademicSidebarPendingResponse>({
            workspaceId: String(workspaceId),
            pendingItemIds: mockPendingItemIds,
        })
    }),
]
