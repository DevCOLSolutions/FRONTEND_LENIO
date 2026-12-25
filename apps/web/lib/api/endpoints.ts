/**
 * Catálogo centralizado de rutas de endpoints de la API (versión 1).
 */
export const ENDPOINTS = {
    auth: {
        loginPassword: "/auth/login-password",
        requestOtp: "/auth/request-otp",
        verifyOtp: "/auth/verify-otp",
        refresh: "/auth/refresh",
        logout: "/auth/logout",
        completeOnboarding: "/auth/complete-onboarding",
        me: "/auth/me",
        emails: {
            list: "/auth/emails",
            requestLink: "/auth/emails/request-link",
            verifyLink: "/auth/emails/verify-link",
            setPrimary: (emailId: string) => `/auth/emails/${emailId}/primary`,
            delete: (emailId: string) => `/auth/emails/${emailId}`,
        },
        // Alias de compatibilidad
        activeWorkspace: "/auth/active-workspace",
    },
    workspaces: {
        list: "/workspaces",
        byId: (nanoId: string) => `/workspaces/${nanoId}`,
        scheduleSettings: (workspaceId: string) => `/workspaces/${workspaceId}/schedule-settings`,
        nonSchoolDays: (workspaceId: string) => `/workspaces/${workspaceId}/non-school-days`,
        sidebarPending: (workspaceId: string) => `/workspaces/${workspaceId}/academic/sidebar-pending`,
    },
    classes: {
        list: "/classes",
        byId: (id: string) => `/classes/${id}`,
        setupProgress: (id: string) => `/classes/${id}/setup-progress`,
        gradebook: (classId: string, periodId?: string, schemeId?: string) => {
            const params = new URLSearchParams()
            if (periodId && periodId !== "all") params.append("periodId", periodId)
            if (schemeId) params.append("schemeId", schemeId)
            const query = params.toString()
            return query ? `/classes/${classId}/gradebook?${query}` : `/classes/${classId}/gradebook`
        },
        gradebookGrid: (classId: string, periodId?: string, schemeId?: string) => {
            const params = new URLSearchParams()
            if (periodId && periodId !== "all") params.append("periodId", periodId)
            if (schemeId) params.append("schemeId", schemeId)
            const query = params.toString()
            return query ? `/classes/${classId}/gradebook?${query}` : `/classes/${classId}/gradebook`
        },
        gradebookAnnual: (classId: string) => `/classes/${classId}/gradebook-annual`,
        gradingSetup: (classId: string) => `/classes/${classId}/grading-setup`,
        periods: {
            close: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/close`,
            reopen: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/reopen`,
            usage: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/usage`,
            consolidated: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/consolidated`,
            descriptors: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/descriptors`,
            observations: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/observations`,
        },
        applyTemplate: (classId: string, templateId: string) => `/classes/${classId}/apply-template/${templateId}`,
        assignments: (classId: string) => `/classes/${classId}/assignments`,
        aiActivities: (classId: string) => `/classes/${classId}/ai/activities`,
        students: (claseId: string, periodId?: string | null) => {
            const params = new URLSearchParams()
            if (periodId && periodId !== "all") params.append("periodId", periodId)
            const query = params.toString()
            return query ? `/classes/${claseId}/students?${query}` : `/classes/${claseId}/students`
        },
        withdrawStudents: (claseId: string) => `/classes/${claseId}/students/withdraw`,
        reactivateStudents: (claseId: string) => `/classes/${claseId}/students/reactivate`,
        studentMovements: (claseId: string, studentId: string) => `/classes/${claseId}/students/${studentId}/movements`,
        transferStudents: (claseId: string) => `/classes/${claseId}/students/transfer`,
        student: (claseId: string, estudianteId: string) => `/classes/${claseId}/students/${estudianteId}`,
        studentPhoto: (classId: string, studentId: string) => `/classes/${classId}/students/${studentId}/photo`,
        attendance: (classId: string) => `/classes/${classId}/attendance`,
        attendanceWeek: (classId: string) => `/classes/${classId}/attendance-week`,
        periodScheduleSlots: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/schedule-slots`,
        periodCycleConfig: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/cycle-config`,
        periodCycleExceptions: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/cycle-exceptions`,
        periodCycleException: (classId: string, periodId: string, date: string) => `/classes/${classId}/periods/${periodId}/cycle-exceptions/${date}`,
        periodCycleCalendar: (classId: string, periodId: string) => `/classes/${classId}/periods/${periodId}/cycle-calendar`,
        tools: {
            randomGroups: (classId: string) => `/classes/${classId}/tools/random-groups`,
            pickGroupStudent: (classId: string) => `/classes/${classId}/tools/pick-group-student`,
            roulette: (classId: string) => `/classes/${classId}/tools/roulette`,
        },
    },
    evaluationSchemes: {
        list: (classId?: string, periodId?: string, isTemplate?: boolean) => {
            const params = new URLSearchParams()
            if (classId) params.append("classId", classId)
            if (periodId && periodId !== "all") params.append("periodId", periodId)
            if (isTemplate !== undefined) params.append("isTemplate", String(isTemplate))
            const query = params.toString()
            return query ? `/evaluation-schemes?${query}` : `/evaluation-schemes`
        },
        byId: (schemeId: string) => `/evaluation-schemes/${schemeId}`,
        create: "/evaluation-schemes",
        clone: (schemeId: string) => `/evaluation-schemes/${schemeId}/clone`,
        finalGrade: (schemeId: string, studentId: string) => `/evaluation-schemes/${schemeId}/students/${studentId}/final-grade`,
        nodesBulk: (schemeId: string) => `/evaluation-schemes/${schemeId}/nodes/bulk`,
        nodes: (schemeId: string) => `/evaluation-schemes/${schemeId}/nodes`,
        updateWeight: (schemeId: string, nodeId: string) => `/evaluation-schemes/${schemeId}/nodes/${nodeId}/weight`,
        node: (schemeId: string, nodeId: string) => `/evaluation-schemes/${schemeId}/nodes/${nodeId}`,
        recordGrade: (schemeId: string, nodeId: string) => `/evaluation-schemes/${schemeId}/nodes/${nodeId}/grades`,
        bulkRecordGrades: (schemeId: string) => `/evaluation-schemes/${schemeId}/grades/bulk`,
    },
    gradingTemplates: {
        list: "/grading-templates",
        byId: (templateId: string) => `/grading-templates/${templateId}`,
        create: "/grading-templates",
        update: (templateId: string) => `/grading-templates/${templateId}`,
        delete: (templateId: string) => `/grading-templates/${templateId}`,
        fromClass: (classId: string) => `/grading-templates/from-class/${classId}`,
    },
    academicGrades: {
        list: "/academic-grades",
        byId: (gradeId: string) => `/academic-grades/${gradeId}`,
        create: "/academic-grades",
        update: (gradeId: string) => `/academic-grades/${gradeId}`,
        delete: (gradeId: string) => `/academic-grades/${gradeId}`,
        courses: (gradeId: string) => `/academic-grades/${gradeId}/courses`,
    },
    courseGroups: {
        list: "/course-groups",
        byId: (courseId: string) => `/course-groups/${courseId}`,
        create: "/course-groups",
        update: (courseId: string) => `/course-groups/${courseId}`,
        delete: (courseId: string) => `/course-groups/${courseId}`,
        students: (courseId: string) => `/course-groups/${courseId}/students`,
        enrollBatch: (courseId: string) => `/course-groups/${courseId}/enroll-batch`,
        bulk: "/course-groups/bulk",
    },
        calendarTemplates: {
        default: "/academic-calendar-templates/default",
        saveDefault: "/academic-calendar-templates/default",
    },
    academicYears: {
        list: "/academic-years",
        active: "/academic-years/active",
        create: "/academic-years",
        byId: (id: string) => `/academic-years/${id}`,
        activate: (id: string) => `/academic-years/${id}/activate`,
        status: (id: string) => `/academic-years/${id}/status`,
        delete: (id: string) => `/academic-years/${id}`,
        periods: (id: string) => `/academic-years/${id}/periods`,
        applyTemplate: (id: string) => `/academic-years/${id}/apply-template`,
    },

    repository: {
        list: "/repositorio",
    },
    templates: {
        list: "/templates",
        byId: (nanoId: string) => `/templates/${nanoId}`,
        versions: (templateId: string) => `/templates/${templateId}/versions`,
        draft: (templateId: string) => `/templates/${templateId}/versions/draft`,
        published: (templateId: string) => `/templates/${templateId}/versions/published`,
        publish: (templateId: string, versionId: string) => `/templates/${templateId}/versions/${versionId}/publish`,
    },
    curriculum: {
        get: "/curriculum",
        byWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}/curriculum`,
        areas: "/curriculum/areas",
        areaById: (areaId: string) => `/curriculum/areas/${areaId}`,
        areaWeighting: (areaId: string) => `/curriculum/areas/${areaId}/weighting`,
        subjects: (areaId: string) => `/curriculum/areas/${areaId}/subjects`,
        subjectsBulk: (areaId: string) => `/curriculum/areas/${areaId}/subjects/bulk`,
        cloneYear: "/curriculum/clone-year",
        subjectById: (subjectId: string) => `/curriculum/subjects/${subjectId}`,
        gradeLevels: "/curriculum/grade-levels",
        gradeLevelById: (id: string) => `/curriculum/grade-levels/${id}`,
    },
    workspaceSchedule: {
        generate: (workspaceId: string) => `/workspaces/${workspaceId}/schedule/generate`,
        apply: (workspaceId: string) => `/workspaces/${workspaceId}/schedule/apply`,
    },
    students: {
        list: "/students",
        create: "/students",
        byId: (studentId: string) => `/students/${studentId}`,
        update: (studentId: string) => `/students/${studentId}`,
        transfers: (studentId: string) => `/students/${studentId}/transfers`,
        eraseIdentity: (studentId: string) => `/students/${studentId}/erase-identity`,
        enrollAcademicYear: (studentId: string) => `/students/${studentId}/academic-enrollment`,
        nextCode: "/api/v1/students/next-code",
        codeSettings: "/api/v1/students/code-settings",
    },
} as const

export default ENDPOINTS
