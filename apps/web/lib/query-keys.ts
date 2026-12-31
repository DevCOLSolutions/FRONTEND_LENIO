/**
 * Fábrica centralizada de Query Keys para TanStack Query.
 * Garantiza consistencia entre `useQuery`, `prefetchQuery` e `invalidateQueries`.
 */
export const queryKeys = {
    auth: {
        me: () => ["me"] as const,
    },
    workspaces: {
        all: () => ["workspaces"] as const,
        detail: (nanoId: string | undefined) => ["workspace", nanoId] as const,
        members: (workspaceId: string | undefined) => ["workspace-members", workspaceId] as const,
        invitations: (workspaceId: string | undefined) => ["workspace-invitations", workspaceId] as const,
    },
    recoveryRule: (workspaceId: string | undefined) => ["recovery-rule", workspaceId] as const,
    schoolShifts: (workspaceId: string | undefined, yearId: string | undefined) => ["school-shifts", workspaceId, yearId] as const,
    myTimetable: (workspaceId: string | undefined, yearId: string | undefined) => ["timetable", workspaceId, yearId, "mine"] as const,
    courseReportCards: (workspaceId: string | undefined, courseId: string | undefined, period: number | undefined) =>
        ["report-cards", workspaceId, courseId, period] as const,
    courseYearGrades: (workspaceId: string | undefined, courseId: string | undefined) => ["year-closing", workspaceId, courseId] as const,
    timetable: (workspaceId: string | undefined, yearId: string) => ["timetable", workspaceId, yearId] as const,
    yearReadiness: (workspaceId: string | undefined, yearId: string | undefined) => ["year-readiness", workspaceId, yearId] as const,
    myPermissions: (workspaceId: string | undefined) => ["my-permissions", workspaceId] as const,
    missingClasses: (workspaceId: string | undefined, yearId: string | undefined) => ["missing-classes", workspaceId, yearId] as const,
    areaEvaluations: (workspaceId: string | undefined, yearId?: string) => (yearId ? (["area-evaluations", workspaceId, yearId] as const) : (["area-evaluations", workspaceId] as const)),
    academicStructure: (workspaceId: string | undefined) => ["academic-structure", workspaceId] as const,
    quality: {
        all: (workspaceId: string | undefined) => ["quality", workspaceId] as const,
        status: (workspaceId: string | undefined) => ["quality", workspaceId, "status"] as const,
        template: (workspaceId: string | undefined) => ["quality", workspaceId, "template"] as const,
        administrators: (workspaceId: string | undefined) => ["quality", workspaceId, "administrators"] as const,
        processes: (workspaceId: string | undefined, includeRetired: boolean) =>
            ["quality", workspaceId, "processes", includeRetired] as const,
        documents: (workspaceId: string | undefined, processId: string) => ["quality", workspaceId, "documents", processId] as const,
        document: (workspaceId: string | undefined, nodeId: string | undefined) => ["quality", workspaceId, "document", nodeId] as const,
        versions: (workspaceId: string | undefined, nodeId: string) => ["quality", workspaceId, "versions", nodeId] as const,
        yearRule: (workspaceId: string | undefined) => ["quality", workspaceId, "year-rule"] as const,
        versionRule: (workspaceId: string | undefined) => ["quality", workspaceId, "version-rule"] as const,
        pending: (workspaceId: string | undefined) => ["quality", workspaceId, "pending"] as const,
        toReview: (workspaceId: string | undefined) => ["quality", workspaceId, "to-review"] as const,
        profile: (workspaceId: string | undefined, processId: string) => ["quality", workspaceId, "profile", processId] as const,
        externalDocuments: (workspaceId: string | undefined, processId: string | undefined) => ["quality", workspaceId, "external-documents", processId] as const,
        externalDocument: (workspaceId: string | undefined, documentId: string) => ["quality", workspaceId, "external-document", documentId] as const,
        search: (workspaceId: string | undefined, filters: object, take: number) => ["quality", workspaceId, "search", filters, take] as const,
        externalAttention: (workspaceId: string | undefined) => ["quality", workspaceId, "external-attention"] as const,
        recordSummary: (workspaceId: string | undefined, processId: string) => ["quality", workspaceId, "record-summary", processId] as const,
        records: (workspaceId: string | undefined, filters: object) => ["quality", workspaceId, "records", filters] as const,
        allForms: (workspaceId: string | undefined) => ["quality", workspaceId, "forms"] as const,
        forms: (workspaceId: string | undefined, processId: string) => ["quality", workspaceId, "forms", processId] as const,
        form: (workspaceId: string | undefined, formId: string) => ["quality", workspaceId, "form", formId] as const,
        recordSheet: (workspaceId: string | undefined, recordId: string) => ["quality", workspaceId, "record-sheet", recordId] as const,
        record: (workspaceId: string | undefined, recordId: string) => ["quality", workspaceId, "record", recordId] as const,
        history: (workspaceId: string | undefined, processId: string | undefined) =>
            ["quality", workspaceId, "history", processId] as const,
    },
    teams: {
        all: (workspaceId: string | undefined) => ["teams", workspaceId] as const,
        detail: (workspaceId: string | undefined, teamId: string | undefined) =>
            ["team", workspaceId, teamId] as const,
        members: (workspaceId: string | undefined, teamId: string | undefined) =>
            ["team-members", workspaceId, teamId] as const,
    },
    classes: {
        all: () => ["classes"] as const,
        list: <TParams = Record<string, unknown>>(workspaceId: string | undefined, params?: TParams) =>
            ["classes", workspaceId, params] as const,
        detail: (nanoId: string | undefined, workspaceId: string | undefined) =>
            ["clase", nanoId, workspaceId] as const,
    },
    templates: {
        all: () => ["templates"] as const,
        list: (categoria?: string) => ["templates", { categoria }] as const,
        detail: (nanoId: string | undefined) => ["templates", nanoId] as const,
        versions: (templateId: string | undefined) => ["templates", templateId, "versions"] as const,
        publishedVersion: (templateId: string | undefined) =>
            ["templates", templateId, "versions", "published"] as const,
    },
} as const

