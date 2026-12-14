import type { ClassGradingSetup, UpdateGradingSetupRequest } from "@/types/gradebook"

/** El backend devuelve el tipo de escala como nombre y lo recibe como número. */
function scaleTypeToNumber(type: ClassGradingSetup["gradingScaleType"]): number {
    if (typeof type === "number") return type
    if (type === "Percentage") return 1
    if (type === "Qualitative") return 2
    return 0
}

/**
 * Arma el PUT de grading-setup a partir de lo que ya tiene la clase: cada sección de ajustes cambia solo lo suyo y
 * el resto viaja tal cual lo devolvió el servidor.
 */
export function buildGradingSetupRequest(
    setup: ClassGradingSetup,
    overrides: Partial<UpdateGradingSetupRequest> = {}
): UpdateGradingSetupRequest {
    return {
        minGrade: setup.minGrade,
        maxGrade: setup.maxGrade,
        passingGrade: setup.passingGrade,
        decimalPlaces: setup.decimalPlaces,
        gradingScaleType: scaleTypeToNumber(setup.gradingScaleType),
        roundingMethod: setup.roundingMethod,
        academicPeriods: setup.academicPeriods,
        evaluationCategories: setup.evaluationCategories,
        performanceLevels: setup.performanceLevels,
        ...overrides,
    }
}
