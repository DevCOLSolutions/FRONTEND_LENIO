import { useInfiniteQuery } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient } from "@/lib/api"
import type { GradeChange } from "@/types/grade-history"

/** Lo que manda el servidor cada vez. Si llegan menos, ya no hay más. */
const PAGE_SIZE = 50

/** Los cambios de notas de una clase, del más reciente al más antiguo. */
export function useGradeHistory(classId: string, studentId?: string) {
    const workspaceId = useActiveWorkspaceId()
    return useInfiniteQuery({
        queryKey: ["grade-history", workspaceId, classId, studentId],
        queryFn: ({ pageParam }) =>
            apiClient.get<GradeChange[]>(`/classes/${classId}/grade-history`, { workspaceId, params: { studentId, beforeId: pageParam } }),
        initialPageParam: undefined as number | undefined,
        getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1)?.id : undefined),
        // Al abrirlo debe verse lo que se acaba de guardar.
        staleTime: 0,
        enabled: Boolean(workspaceId),
    })
}
