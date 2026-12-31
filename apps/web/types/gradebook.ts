import type { PeriodRecovery, RecoveryRule } from "@/types/period-recovery"

// ==========================================
// 1. Esquemas de Evaluación Jerárquicos (Evaluation Schemes)
// ==========================================

export type EvaluationNodeType = 0 | 1 | 2 | "Leaf" | "Group"

export interface EvaluationNodeDto {
    id: string // PublicId o GUID
    publicId?: string
    schemeId?: string
    parentId?: string | null
    parentNodeId?: string | null
    name: string
    weightBps: number // Puntos básicos: 10000 = 100%, 100 = 1%
    orderIndex: number
    nodeType: EvaluationNodeType // 0/2 = Leaf (Calificable), 1 = Group (Agrupador)
    isLeaf?: boolean
    weightPercentage?: number // Peso relativo entre hermanos directos (suma 100% por nivel)
    globalWeightPercentage?: number // Peso acumulado efectivo en el 100% total del esquema
    totalLeavesCount?: number // Cantidad total de actividades terminales (Leaf) dentro del nodo o su subárbol
    directChildrenCount?: number // Cantidad de subnodos/hijos directos
    averageLeafGlobalWeightPercentage?: number // Ponderado promedio por actividad bajo este subnodo
    dueDate?: string | null
    description?: string | null
    color?: string | null
    colorHex?: string | null
    children?: EvaluationNodeDto[]
    createdAtUtc?: string
    lastModifiedAtUtc?: string | null
}

export type EvaluationNodeResponse = EvaluationNodeDto

export interface EvaluationSchemeDto {
    id: string // PublicId del esquema
    publicId?: string
    workspaceId?: string
    classId?: string | null
    academicPeriodId?: string | null
    periodId?: string | null
    name: string
    description?: string | null
    scaleMin: number // ej. 1.00
    scaleMax: number // ej. 5.00
    passingScore: number // ej. 3.00
    decimalPlaces: number // 0 a 4
    isTemplate: boolean
    nodesCount?: number
    /** Solo en plantillas: cuántas estructuras de clase parten de ella. */
    usedByCount?: number
    /** Plantilla de la que se creó esta estructura (null si no viene de una o se eliminó). */
    sourceTemplate?: { id: string; name: string } | null
    rootNodes?: EvaluationNodeDto[]
    gradeEntries?: GradeEntryDto[]
    createdAtUtc?: string
    lastModifiedAtUtc?: string | null
}

export type EvaluationSchemeSummaryResponse = EvaluationSchemeDto

export interface InitialNodeDraft {
    name: string
    weightBps: number
    nodeType: 1 | 2 | 0 | "Leaf" | "Group"
    orderIndex?: number
    color?: string | null
    colorHex?: string | null
    children?: InitialNodeDraft[]
}

export interface CreateEvaluationSchemeRequest {
    name: string
    description?: string | null
    scaleMin?: number
    scaleMax?: number
    passingScore?: number
    decimalPlaces?: number
    isTemplate?: boolean
    classId?: string | null
    academicPeriodId?: string | null
    periodId?: string | null
    initialNodes?: InitialNodeDraft[] | null
}

export interface SiblingWeightAdjustmentDto {
    nodeId: string
    weightBps: number
    newWeightBps?: number
}

export interface AddEvaluationNodeRequest {
    schemeId?: string
    parentNodeId?: string | null
    name: string
    weightBps: number
    nodeType: 1 | 2 | 0 | "Leaf" | "Group"
    orderIndex?: number
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[]
    // Compatibilidad adicional
    dueDate?: string | null
    description?: string | null
    color?: string | null
    colorHex?: string | null
    weightPercentage?: number
    localWeightPercentage?: number
    type?: "Leaf" | "Group" | number
    parentId?: string | null
}

export interface UpdateNodeWeightRequest {
    newWeightBps: number
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[]
}

export interface RemoveEvaluationNodeRequest {
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[]
}

export interface CloneEvaluationSchemeRequest {
    newName: string
    asTemplate?: boolean
    targetClassId?: string | null
    targetPeriodId?: string | null
    academicPeriodId?: string | null
}

export interface BulkEvaluationNodeItem {
    name: string
    weightBps: number
    nodeType: "Group" | "Leaf" | 1 | 2 | 0
    orderIndex?: number
    dueDate?: string | null
    description?: string | null
    color?: string | null
    colorHex?: string | null
    children?: BulkEvaluationNodeItem[]
}

export interface BulkCreateEvaluationNodesRequest {
    parentNodeId?: string | null
    replaceExisting: boolean
    nodes: BulkEvaluationNodeItem[]
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[] | null
}

// ==========================================
// 2. Configuración de Calificación (Grading Setup de la Clase)
// ==========================================
export interface AcademicPeriodDto {
    id?: string // PublicId del periodo (si ya existe)
    name: string // ej. "Periodo 1"
    periodNumber?: number // 1, 2, 3...
    weightPercentage: number // Ponderación % (ej. 25 o 100 si es periodo único)
    startDate?: string | null // "YYYY-MM-DD"
    endDate?: string | null // "YYYY-MM-DD"
    isClosed?: boolean
}

export interface EvaluationCategoryDto {
    id?: string // PublicId de la categoría (si ya existe)
    name: string // ej. "Evaluaciones Parciales", "Talleres"
    weightPercentage: number // Ponderación % (ej. 40)
    colorHex?: string // ej. "#3B82F6"
    dropLowestScore?: boolean
}

export interface PerformanceLevelDto {
    name: string // ej. "Bajo", "Básico", "Alto", "Superior"
    shortCode?: string // ej. "BAJ", "BAS", "ALT", "SUP"
    minScore: number // ej. 1.0
    maxScore: number // ej. 2.9
    isPassing: boolean // false si reprueba, true si aprueba
    colorHex: string // ej. "#EF4444"
    description?: string
}

/** Sábana anual ya consolidada por el backend (GET /classes/{id}/gradebook-annual). */
export interface ClassAnnualGradebookResponse {
    classId: string
    /** Solo en un colegio: con qué nota queda quien recupera. */
    recoveryRule?: RecoveryRule | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    periods: {
        id: string
        name: string
        periodNumber: number
        weightPercentage: number
        isClosed: boolean
        schemeId: string | null
    }[]
    students: {
        studentId: string
        firstName: string
        lastName: string
        fullName: string
        studentCode: string | null
        periodGrades: { periodId: string; score: number | null; isPassing: boolean; gradedWeightPercentage: number; recovery?: PeriodRecovery | null }[]
        /** Ya incluye la recuperación final. */
        annualScore: number | null
        finalRecovery?: PeriodRecovery | null
        isPassing: boolean
        evaluatedWeightPercentage: number
    }[]
    periodAverages: Record<string, number | null>
    annualClassAverage: number | null
    stats: { totalStudents: number; passingCount: number; failingCount: number; passingPercentage: number }
}

export interface ClassGradingSetup {
    classPublicId?: string
    classId?: string
    minGrade: number // ej. 1.0
    maxGrade: number // ej. 5.0
    passingGrade: number // ej. 3.0
    decimalPlaces: number // 0 a 4
    gradingScaleType: "Numeric" | "Percentage" | "Qualitative" | number
    roundingMethod?: "RoundHalfUp" | "Floor" | "Ceiling" | "standard" | "truncate" | string
    structureType?: string
    isFullyConfigured?: boolean
    totalPeriodsWeight?: number
    totalCategoriesWeight?: number
    academicPeriods: AcademicPeriodDto[]
    evaluationCategories: EvaluationCategoryDto[]
    performanceLevels: PerformanceLevelDto[]
    /** Rango del año escolar de la clase ("YYYY-MM-DD"); las fechas de los periodos deben caer dentro */
    academicYearStartDate?: string | null
    academicYearEndDate?: string | null
    /** Escala guardada de la que parte la clase (null si no tiene o se eliminó). */
    sourceTemplate?: { id: string; name: string; isDefault?: boolean } | null
    /** true si la clase cambió la escala o los niveles respecto a su escala de origen. */
    sourceTemplateModified?: boolean
    /** Solo en la respuesta de guardar: lo que quedó fuera del rango al cambiar fechas de periodos con datos. */
    dateChangeWarnings?: PeriodDateChangeWarning[]
}

/** Lo que quedó fuera del rango de fechas nuevo de un periodo (solo se informa, no se toca). */
export interface PeriodDateChangeWarning {
    periodId: string
    periodName: string
    activitiesOutsideRangeCount: number
    assignmentsOutsideRangeCount: number
    attendanceRecordsOutsideRangeCount: number
}

/** Qué tiene registrado un periodo: de ahí sale lo que se pierde si se quita. */
export interface ClassPeriodUsage {
    periodId: string
    periodName: string
    gradesCount: number
    activitiesCount: number
    attendanceRecordsCount: number
    assignmentsCount: number
    scheduleSlotsCount: number
    consolidatedRecordsCount: number
    classPlansCount: number
    cycleExceptionsCount: number
    hasDescriptors: boolean
    hasData: boolean
    isClosed: boolean
}

export interface UpdateGradingSetupRequest {
    minGrade: number
    maxGrade: number
    passingGrade: number
    decimalPlaces: number
    gradingScaleType: number // 0: Numeric, 1: Percentage, 2: Qualitative
    roundingMethod?: string
    academicPeriods: AcademicPeriodDto[]
    evaluationCategories: EvaluationCategoryDto[]
    performanceLevels?: PerformanceLevelDto[]
    /** Periodos con datos que la persona confirmó quitar; sin esto el servidor no borra nada. */
    confirmDataLossPeriodIds?: string[]
}

// ==========================================
// 3. Matriz de Calificaciones (Gradebook Grid)
// ==========================================
export interface GradebookColumn {
    id: string // Identificador principal
    publicId?: string
    nodeId?: string
    evaluationNodeId?: string
    name: string // Nombre de la columna / actividad / categoría
    type: "Group" | "Leaf" // Group: Periodo/Categoría con sub-nodos | Leaf: Actividad calificada
    parentId?: string | null // ID del nodo padre (ej. ID del Periodo o Categoría)
    parentNodeId?: string | null
    periodId?: string | null // ID del periodo al que pertenece
    weightBps?: number // Puntos básicos (10000 = 100%)
    localWeightPercentage: number // Peso relativo al padre (ej. 40%)
    weightPercentage?: number // Helper calculado en % (relativo a hermanos)
    globalWeightPercentage: number // Peso sobre la nota anual o final (ej. 10%)
    totalLeavesCount?: number // Total de actividades calificables en este subárbol
    directChildrenCount?: number // Cantidad de subnodos directos
    averageLeafGlobalWeightPercentage?: number // Ponderación promedio por actividad
    orderIndex: number
    dueDate?: string | null
    description?: string | null
    isClosed?: boolean
    /** Lo decidió el área y el docente no lo cambia */
    isLockedByArea?: boolean
    color?: string | null
    colorHex?: string
    paletteId?: string
    aliases?: string[]
}

export interface GradebookStudent {
    id: string // Identificador principal
    studentId?: string
    publicId?: string
    studentCode?: string // Código de matrícula
    firstName: string
    lastName: string
    fullName: string
    avatarUrl?: string
    aliases?: string[]
    finalGrade?: number | null
    finalScore?: number | null
    definitiveScore?: number | null
    isPassing?: boolean | null
    gradedWeightPercentage?: number
    performanceLevel?: string
    performanceDescriptor?: string | null
    observation?: string | null
    teacherObservation?: string | null
    cells?: GradebookCellEntry[]
    /** Si presentó recuperación del periodo. `finalGrade` ya la tiene en cuenta. */
    recovery?: PeriodRecovery | null
}

export interface GradebookCellEntry {
    nodeId: string // PublicId de la columna/nodo hoja
    studentId?: string // PublicId del estudiante
    score?: number | null // Calificación numérica asignada
    isExcused: boolean // Si está justificado / exonerado
    feedback?: string | null
    gradedBy?: string | null
    gradedAtUtc?: string | null
    updatedAtUtc?: string | null
}

export interface ClassGradebookGridResponse {
    /** Plantilla de la que salió la estructura que se está viendo */
    sourceTemplate?: { id: string; name: string } | null
    classId: string
    className?: string
    schemeId?: string | null // PublicId del esquema de evaluación (null si no existe esquema)
    hasScheme?: boolean
    schemeName?: string
    academicPeriodId?: string | null
    periodId?: string | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    roundingMethod?: string
    columns: GradebookColumn[]
    students: GradebookStudent[]
    grades: GradebookCellEntry[] // Matriz de notas registradas
    academicPeriods?: AcademicPeriodDto[]
    performanceLevels?: PerformanceLevelDto[]
    /** La regla de recuperación del colegio. Vacía si aquí no se registran recuperaciones. */
    recoveryRule?: RecoveryRule | null
}

// ==========================================
// 4. Registro de Notas (Individual y Masivo)
// ==========================================
export interface GradeEntryDto {
    id: string
    publicId?: string
    nodeId: string
    studentId: string
    score: number
    isExcused: boolean
    gradedBy?: string | null
    feedback?: string | null
    gradedAtUtc?: string | null
}

export interface RecordGradeRequest {
    schemeId: string // PublicId del esquema
    nodeId: string // PublicId del nodo hoja a calificar
    studentId: string // PublicId del estudiante
    score?: number | null // Valor numérico de la calificación (null para limpiar/dejar en blanco)
    isExcused?: boolean
    feedback?: string | null
}

export interface BulkGradeItem {
    nodeId: string
    studentId: string
    score?: number | null
    isExcused?: boolean
    feedback?: string | null
}

export interface BulkRecordGradesRequest {
    schemeId: string
    nodeId?: string
    grades: BulkGradeItem[]
    /** Por qué corrige alguien que no es el docente de la clase. */
    reason?: string
}

export interface NodeBreakdownDto {
    nodeId: string
    parentId?: string | null
    nodeName: string
    nodeType?: "Group" | "Leaf" | number | string
    relativeWeightBps?: number
    weightPercentage?: number
    relativeWeightPercentage?: number
    globalWeightFraction?: number
    globalWeightPercentage: number
    totalLeavesCount?: number
    directChildrenCount?: number
    averageLeafGlobalWeightPercentage?: number
    depth?: number
    score?: number | null
    isExcused?: boolean
    weightedContribution?: number | null
    contribution?: number
    feedback?: string | null
    gradedAtUtc?: string | null
    gradedBy?: string | null
}

export type NodeGradeBreakdownDto = NodeBreakdownDto

export interface StudentFinalGradeResponse {
    schemeId: string
    schemeName?: string
    studentId: string
    scaleMin: number
    scaleMax: number
    passingScore: number
    /** null cuando al estudiante aún no se le ha calificado nada. */
    finalGrade: number | null
    isPassing: boolean | null
    gradedWeightPercentage: number
    breakdown: NodeBreakdownDto[]
}

export type CalculateFinalGradeResponse = StudentFinalGradeResponse

export interface EvaluationSchemeDetailResponse extends EvaluationSchemeDto {
    id: string
    workspaceId: string
    name: string
    description?: string | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    isTemplate: boolean
    classId?: string | null
    academicPeriodId?: string | null
    rootNodes: EvaluationNodeDto[]
    gradeEntries: GradeEntryDto[]
}

// ==========================================
// 5. Cierre y Consolidación de Periodos (Snapshots JSONB)
// ==========================================
export interface StudentPeriodSummary {
    studentId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode?: string
    finalScore: number | null // Nota definitiva del periodo; null si no tuvo ninguna nota
    isPassing: boolean | null // ¿Aprobó el periodo? null si no tuvo ninguna nota
    performanceLevel?: string // "Bajo" | "Básico" | "Alto" | "Superior"
    performanceDescriptor?: string | null // Juicio valorativo correspondiente al nivel
    teacherObservation?: string | null // Observación cualitativa personal del profesor
    consolidatedAtUtc: string
    treeSnapshot?: unknown
    recovery?: PeriodRecovery | null
}

export interface AcademicPeriodConsolidatedResponse {
    periodId: string
    periodName: string
    periodNumber: number
    classId: string
    className: string
    isClosed: boolean
    closedAtUtc?: string
    closedBy?: string
    consolidatedStudents: StudentPeriodSummary[]
}

// ==========================================
// 5.1 Descriptores de Desempeño y Observaciones Cualitativas
// ==========================================
export interface PerformanceDescriptorDto {
    levelName: string // "Superior" | "Alto" | "Básico" | "Bajo"
    descriptorText: string
    recommendations?: string | null
}

export interface PeriodDescriptorsResponse {
    value?: PerformanceDescriptorDto[]
}

export interface SavePeriodDescriptorsRequest {
    descriptors: PerformanceDescriptorDto[]
}

export interface StudentObservationDto {
    studentId: string
    observation: string
}

export interface SaveStudentObservationsRequest {
    observations: StudentObservationDto[]
}

export interface CloseAcademicPeriodRequest {
    periodId: string
    studentObservations?: StudentObservationDto[]
}

// ==========================================
// 6. Creación / Gestión de Nodos (Leafs y Groups)
// ==========================================
export interface CreateEvaluationNodeRequest {
    schemeId: string
    parentNodeId?: string | null
    parentId?: string | null
    name: string
    type?: "Group" | "Leaf" | number
    nodeType?: 1 | 2 | 0 | "Group" | "Leaf"
    weightBps?: number // Puntos básicos (1% = 100, 100% = 10000)
    weightPercentage?: number
    localWeightPercentage?: number
    weight?: number
    dueDate?: string | null
    description?: string | null
    color?: string | null
    colorHex?: string | null
    orderIndex?: number
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[]
}

export interface UpdateEvaluationNodeRequest {
    name?: string
    description?: string | null
    color?: string | null
    colorHex?: string | null
    dueDate?: string | null
    weightBps?: number
    localWeightPercentage?: number
    weightPercentage?: number
    siblingWeightAdjustments?: SiblingWeightAdjustmentDto[]
}

// ==========================================
// 7. Plantillas de Calificación (Grading Templates)
// ==========================================
/** Nivel de una escala guardada; sin rango fijo, el servidor manda el rango en null. */
export type GradingTemplateLevelDto = Omit<PerformanceLevelDto, "minScore" | "maxScore"> & {
    minScore?: number | null
    maxScore?: number | null
    order?: number
}

export interface GradingTemplateDto {
    id: string
    publicId?: string
    name: string
    description?: string | null
    /** Norma o fuente de la escala, por ejemplo el decreto de donde salen los niveles. */
    source?: string | null
    isDefault?: boolean
    scaleType?: number | string
    gradingScaleType?: number | string
    /** Null cuando la escala solo define niveles y el rango lo elige cada clase. */
    minGrade?: number | null
    maxGrade?: number | null
    passingGrade?: number | null
    decimalPlaces?: number | null
    academicPeriods?: AcademicPeriodDto[]
    periods?: AcademicPeriodDto[]
    evaluationCategories?: EvaluationCategoryDto[]
    categories?: EvaluationCategoryDto[]
    performanceLevels?: GradingTemplateLevelDto[]
    attendanceStatusOptions?: unknown
    /** Cuántas clases tienen esta escala como origen. */
    usedByClassesCount?: number
}

export interface CreateGradingTemplateRequest {
    name: string
    description?: string | null
    isDefault?: boolean
    minGrade?: number | null
    maxGrade?: number | null
    passingGrade?: number | null
    decimalPlaces?: number | null
    scaleType?: number
    source?: string | null
    periods?: AcademicPeriodDto[]
    categories?: EvaluationCategoryDto[]
    performanceLevels?: GradingTemplateLevelDto[]
    attendanceStatusOptions?: unknown
}

export interface SaveTemplateFromClassRequest {
    classId: string
    name: string
    description?: string | null
    isDefault?: boolean
}

export interface ApplyTemplateRequest {
    templateId: string
}
