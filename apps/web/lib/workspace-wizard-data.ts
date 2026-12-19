import type { EducationalLevel } from "@/hooks/workspace/use-create-workspace"

export const COUNTRIES = [
    { code: "CO", name: "Colombia", flag: "🇨🇴", timezone: "America/Bogota", currency: "COP" },
    { code: "MX", name: "México", flag: "🇲🇽", timezone: "America/Mexico_City", currency: "MXN" },
    { code: "PE", name: "Perú", flag: "🇵🇪", timezone: "America/Lima", currency: "PEN" },
    { code: "EC", name: "Ecuador", flag: "🇪🇨", timezone: "America/Guayaquil", currency: "USD" },
    { code: "CL", name: "Chile", flag: "🇨🇱", timezone: "America/Santiago", currency: "CLP" },
    { code: "AR", name: "Argentina", flag: "🇦🇷", timezone: "America/Argentina/Buenos_Aires", currency: "ARS" },
    { code: "ES", name: "España", flag: "🇪🇸", timezone: "Europe/Madrid", currency: "EUR" },
    { code: "US", name: "Estados Unidos", flag: "🇺🇸", timezone: "America/New_York", currency: "USD" },
    { code: "PA", name: "Panamá", flag: "🇵🇦", timezone: "America/Panama", currency: "USD" },
    { code: "CR", name: "Costa Rica", flag: "🇨🇷", timezone: "America/Costa_Rica", currency: "CRC" },
    { code: "GT", name: "Guatemala", flag: "🇬🇹", timezone: "America/Guatemala", currency: "GTQ" },
    { code: "DO", name: "Rep. Dominicana", flag: "🇩🇴", timezone: "America/Santo_Domingo", currency: "DOP" },
    { code: "BO", name: "Bolivia", flag: "🇧🇴", timezone: "America/La_Paz", currency: "BOB" },
    { code: "UY", name: "Uruguay", flag: "🇺🇾", timezone: "America/Montevideo", currency: "UYU" },
]

export const COMMON_TIMEZONES = [
    "America/Bogota",
    "America/Mexico_City",
    "America/Lima",
    "America/Guayaquil",
    "America/Santiago",
    "America/Argentina/Buenos_Aires",
    "America/Caracas",
    "America/Panama",
    "America/Costa_Rica",
    "America/Guatemala",
    "America/Santo_Domingo",
    "America/La_Paz",
    "America/Montevideo",
    "America/New_York",
    "America/Chicago",
    "Europe/Madrid",
]

export const INSTITUTION_TYPES = [
    "Colegio Privado",
    "Colegio Público",
    "Universidad",
    "Instituto Técnico",
    "Centro de Idiomas",
    "Centro de Formación Continua",
    "Otro",
]

export const EDUCATIONAL_LEVELS: { value: EducationalLevel; label: string; desc: string }[] = [
    { value: "K12", label: "K12 (Primaria y Secundaria)", desc: "Educación básica, primaria y bachillerato" },
    { value: "HigherEducation", label: "Educación Superior", desc: "Universidades, pregrados y posgrados" },
    { value: "TechnicalBootcamp", label: "Técnico / Laboral", desc: "Institutos técnicos, bootcamps y academias" },
    { value: "Other", label: "Otro", desc: "Entornos de tutoría, academias libres o consultoría" },
]

export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}
