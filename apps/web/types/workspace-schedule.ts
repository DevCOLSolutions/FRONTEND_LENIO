export type TimetableAlgorithm = "Greedy" | "GreedyWithCollisionSolver";

export interface TimetableBlockApiDto {
    blockIndex: number;
    name: string;
    startTime: string; // HH:mm:ss or HH:mm
    endTime: string;
    isBreak?: boolean;
}

export interface TimetableSlotResponse {
    id: string;
    courseGroupId: string;
    courseGroupName: string;
    subjectId: string;
    subjectName: string;
    subjectCode?: string | null;
    dayNumber: number;
    blockIndex: number;
    startTime: string;
    endTime: string;
    teacherId?: string | null;
    teacherName?: string | null;
    room?: string | null;
}

export interface TimetableConflictResponse {
    conflictType: string;
    description: string;
    dayNumber: number;
    blockIndex: number;
    affectedGroupIds: string[];
    affectedGroupNames: string[];
    teacherId?: string | null;
    room?: string | null;
}

export interface TimetableMetricsResponse {
    totalRequiredHours: number;
    totalAssignedHours: number;
    coveragePercentage: number;
    initialCollisionsCount: number;
    resolvedCollisionsCount: number;
    finalCollisionsCount: number;
    executionTimeMs: number;
}

export interface WorkspaceTimetableResponse {
    isSuccess: boolean;
    algorithm: string;
    academicYear: number;
    slots: TimetableSlotResponse[];
    conflicts: TimetableConflictResponse[];
    metrics: TimetableMetricsResponse;
}

export interface GenerateScheduleApiRequest {
    academicYear: number;
    algorithm?: TimetableAlgorithm;
    daysOfWeek?: number[];
    blocks?: TimetableBlockApiDto[];
    maxConsecutiveHoursPerDayPerSubject?: number;
    dryRun?: boolean;
}

export interface ApplySlotApiDto {
    courseGroupId: string;
    subjectId: string;
    dayNumber: number;
    startTime: string;
    endTime: string;
    room?: string | null;
}

export interface ApplyScheduleApiRequest {
    academicYear: number;
    slots: ApplySlotApiDto[];
}

export interface ApplyWorkspaceScheduleResponse {
    totalSlotsCreated: number;
    affectedClassesCount: number;
    message: string;
}
