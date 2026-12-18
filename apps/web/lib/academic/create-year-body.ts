import type { CreateAcademicYearPayload } from "@/types/academic-year"

/** Cuerpo que espera `POST /academic-years`. Lo usan la pantalla de años y el onboarding, para que ambos envíen lo mismo. */
export function buildCreateYearBody(payload: CreateAcademicYearPayload) {
    const name = payload.name.trim()
    return {
        name,
        startDate: payload.startDate,
        endDate: payload.endDate ?? null,
        code: payload.calendarType ?? null,
        description: `Año lectivo ${name}`,
        setAsActive: payload.isCurrentActive ?? payload.status === "active",
    }
}
