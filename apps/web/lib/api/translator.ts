import { ApiError } from "./errors"

/**
 * Diccionario de códigos de error estándar del backend traducidos al español.
 */
const ERROR_CODE_TRANSLATIONS: Record<string, string> = {
    // Agenda
    "Agenda.EventEnded": "Este evento ya terminó hace más de 24 horas y queda como historial: no se puede editar ni eliminar.",
    // Valoraciones
    "ClassAcademicPeriod.AlreadyClosed": "Ese periodo ya está cerrado.",
    "ClassAcademicPeriod.NotClosed": "Ese periodo ya está abierto.",
    "ClassAcademicPeriod.NotFound": "Ese periodo ya no existe.",
    "EvaluationGrade.ScoreOutOfRange": "La nota está fuera de la escala de la clase.",
    "EvaluationNode.CannotGradeGroupNode": "Las notas se ponen en las actividades, no en los ejes ni instrumentos.",
    "EvaluationNode.NotFound": "Ese elemento de la planilla ya no existe.",
    "EvaluationScheme.InvalidWeightDistribution": "Los porcentajes deben sumar 100.",
    // Escalas de valoración
    "EvaluationScheme.DuplicateName": "Ya tienes una estructura con ese nombre.",
    "EvaluationScheme.NotATemplate": "Solo se pueden editar o eliminar estructuras guardadas como plantilla.",
    "EvaluationScheme.HasGrades": "No podemos eliminarla porque tiene calificaciones asociadas.",
    "EvaluationScheme.Forbidden": "Solo el propietario o un administrador puede gestionar las estructuras de evaluación.",
    "EvaluationScheme.NotFound": "Esa estructura ya no existe.",
    "GradingTemplate.DuplicateName": "Ya tienes una escala de valoración con ese nombre.",
    "GradingTemplate.Forbidden": "Solo el propietario o un administrador puede gestionar las escalas de valoración.",
    "GradingTemplate.LimitReached": "Llegaste al máximo de escalas de valoración de este espacio.",
    "GradingTemplate.NotFound": "Esa escala de valoración ya no existe.",
    // Autenticación & OTP
    "Auth.InvalidOtp": "El código de verificación es inválido o ha expirado.",
    "Auth.OtpExpired": "El código de verificación ha expirado. Solicita uno nuevo.",
    "Auth.InvalidCredentials": "El correo electrónico o la contraseña son incorrectos.",
    "Auth.UserNotFound": "No existe una cuenta registrada con este correo electrónico.",
    "Auth.EmailNotVerified": "El correo electrónico aún no ha sido verificado.",
    "Auth.AccountLocked": "Tu cuenta ha sido bloqueada temporalmente por seguridad.",
    "Auth.TooManyRequests": "Demasiados intentos. Por favor espera unos minutos.",
    "Auth.EmailAlreadyInUse": "Ya existe una cuenta registrada con este correo.",
    "Auth.InvalidRefreshToken": "Tu sesión ha expirado. Por favor inicia sesión nuevamente.",

    // Workspaces & Permisos
    "Workspace.NotFound": "El espacio de trabajo no fue encontrado.",
    "Workspace.AccessDenied": "No tienes permisos para acceder a este espacio de trabajo.",
    "Workspace.LimitReached": "Has alcanzado el límite máximo de espacios de trabajo.",
    "Plan.PersonalWorkspaceLimitReached": "Has alcanzado el límite de espacios personales de tu plan. Mejora tu plan para crear más.",
    "Workspace.Inactive": "Este espacio está suspendido o archivado y no permite operar por ahora.",
    "Workspace.AlreadyMember": "Ya eres parte de este espacio.",
    "Workspace.InvitationEmailMismatch": "Esta invitación está dirigida a otro correo. Asocia ese correo a tu cuenta para unirte.",
    "Auth.EmailBelongsToAnotherAccount": "Ese correo ya pertenece a otra cuenta de Lenio. Inicia sesión con esa cuenta para unirte.",

    // Clases & Currículo
    "Class.DuplicateCourseIdentifier": "Ya existe una clase con este curso/grupo para este grado en el año seleccionado.",
    "Class.Archived": "La clase está archivada y es de solo lectura. Restáurala para hacer cambios.",
    "Class.NotArchived": "La clase no está archivada.",
    "Class.NotFound": "La clase solicitada no existe o fue eliminada.",
    "AcademicYear.NoActive": "Primero crea el año escolar de este espacio.",
    "AcademicYear.NameAlreadyExists": "No se puede restaurar: ya existe otro año escolar con ese nombre. Cámbiale el nombre al otro o elimínalo.",
    "AcademicYear.HasClasses": "Este año tiene clases. Elimínalas o muévelas primero.",
    "AcademicYear.HasEnrollments": "Este año tiene estudiantes matriculados, así que no se puede eliminar.",
    // Papelera
    "Class.AcademicYearInTrash": "Esta clase es de un año escolar que está en la papelera. Restaura primero el año y luego la clase.",
    "AcademicYear.HasTrashedClasses": "Este año todavía tiene clases en la papelera. Antes elimínalas definitivamente o espera a que se borren.",
    "Trash.Forbidden": "Solo el propietario o un administrador del espacio puede usar la papelera.",
    "Trash.InvalidKind": "Ese tipo de elemento no está en la papelera.",
    "Trash.ItemNotFound": "Ese elemento ya no está en la papelera (puede que se haya restaurado o borrado).",
    "AcademicYear.AlreadyExists": "Ya existe un año escolar con ese nombre en este espacio.",
    "Class.InvalidAcademicYear": "El año lectivo seleccionado no es válido.",
    "Class.GradeLevelRequired": "Debes seleccionar un grado escolar válido.",
    "Class.SubjectRequired": "Debes seleccionar una asignatura válida.",
    "Class.NameRequired": "El nombre de la clase es obligatorio.",
    "Curriculum.NotFound": "El currículo educativo no fue encontrado.",

    // Validaciones Generales
    "Validation.InvalidEmail": "El formato del correo electrónico no es válido.",
    "Validation.PasswordTooWeak": "La contraseña no cumple con los requisitos de seguridad.",
    "Validation.RequiredField": "Por favor completa todos los campos requeridos.",
    "Validation.PeriodsSum": "La suma de los porcentajes de los periodos debe ser exactamente 100%.",
}

const FIELD_NAME_TRANSLATIONS: Record<string, string> = {
    Name: "Nombre de la clase",
    name: "Nombre de la clase",
    GradeLevelId: "Grado escolar",
    gradeLevelId: "Grado escolar",
    SubjectId: "Asignatura",
    subjectId: "Asignatura",
    CourseIdentifier: "Grupo / Curso",
    courseIdentifier: "Grupo / Curso",
    AcademicYear: "Año lectivo",
    academicYear: "Año lectivo",
    MinGrade: "Nota mínima",
    minGrade: "Nota mínima",
    MaxGrade: "Nota máxima",
    maxGrade: "Nota máxima",
    PassingGrade: "Nota aprobatoria",
    passingGrade: "Nota aprobatoria",
    Periods: "Periodos académicos",
    periods: "Periodos académicos",
    PerformanceLevels: "Niveles de desempeño",
    performanceLevels: "Niveles de desempeño",
}

/**
 * Mapeo heurístico de frases comunes en inglés devueltas en `detail` o `title`.
 */
const COMMON_ENGLISH_PHRASES: Array<{ pattern: RegExp; translation: string }> = [
    { pattern: /duplicate.*(course|class|identifier)|already exists/i, translation: "Ya existe una clase con este grupo o curso para este grado en el año seleccionado." },
    { pattern: /invalid.*(otp|code)|(otp|code).*invalid/i, translation: "El código de verificación es inválido o ha expirado." },
    { pattern: /expired.*(otp|code)|(otp|code).*expired/i, translation: "El código de verificación ha expirado. Solicita uno nuevo." },
    { pattern: /invalid.*credential|invalid.*password|invalid.*email/i, translation: "El correo electrónico o la contraseña son incorrectos." },
    { pattern: /user.*not.*found|account.*not.*found/i, translation: "No existe una cuenta registrada con este correo." },
    { pattern: /email.*already.*(exist|taken|use)/i, translation: "Este correo electrónico ya se encuentra registrado." },
    { pattern: /too.*many.*(attempt|request)|rate.*limit/i, translation: "Demasiados intentos. Por favor espera unos minutos." },
    { pattern: /credentials.*(missing|invalid|expired)/i, translation: "Credenciales inválidas o sesión expirada." },
    { pattern: /access.*denied|forbidden|permission/i, translation: "No tienes permiso para realizar esta acción." },
    { pattern: /not.*found/i, translation: "El recurso solicitado no fue encontrado." },
    { pattern: /field is required|is required/i, translation: "Este campo es obligatorio." },
]

/**
 * Traduce una lista de errores de validación de campo a un texto amigable en español.
 */
function translateValidationErrors(errors: Record<string, string[]>): string {
    const lines: string[] = []
    for (const [rawField, messages] of Object.entries(errors)) {
        const friendlyField = FIELD_NAME_TRANSLATIONS[rawField] || rawField
        const formattedMessages = messages.map((msg) => {
            for (const item of COMMON_ENGLISH_PHRASES) {
                if (item.pattern.test(msg)) return item.translation
            }
            if (/is required/i.test(msg)) {
                return `El campo ${friendlyField} es obligatorio.`
            }
            return msg
        })
        lines.push(`${friendlyField}: ${formattedMessages.join(", ")}`)
    }
    return lines.join(". ")
}

/**
 * Obtiene un mensaje de error amigable en español a partir de cualquier excepción o ApiError.
 */
/** El servidor escribe algunos mensajes en inglés: esos nunca se muestran */
const LOOKS_ENGLISH = /\b(the|is|are|was|were|not|cannot|must|already|with|for|found|failed|invalid|required|occurred)\b/i

export function getApiErrorMessage(err: unknown, defaultFallback = "Ocurrió un error inesperado. Intenta de nuevo."): string {
    const message = translateApiError(err, defaultFallback)
    return LOOKS_ENGLISH.test(message) ? defaultFallback : message
}

function translateApiError(err: unknown, defaultFallback: string): string {
    if (!err) return defaultFallback

    if (err instanceof ApiError) {
        // 1. Prioridad: Código de error explícito
        if (err.code) {
            const codeTranslation = ERROR_CODE_TRANSLATIONS[err.code]
            if (codeTranslation) return codeTranslation
        }

        // 2. Errores de validación de campo (RFC 7807 validationErrors)
        if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
            const translated = translateValidationErrors(err.validationErrors)
            if (translated) return translated
        }

        // 3. Comprobar patrones comunes en inglés dentro de `detail` o `message`
        const rawDetail = err.detail || err.message || ""
        for (const item of COMMON_ENGLISH_PHRASES) {
            if (item.pattern.test(rawDetail)) {
                return item.translation
            }
        }

        // 4. Si el mensaje viene del backend con información específica, mostrarlo
        if (rawDetail && rawDetail !== `Error HTTP ${err.status}` && rawDetail !== "Bad Request") {
            return rawDetail
        }

        // 5. Fallback amigable por código de estado HTTP
        switch (err.status) {
            case 400:
                return "Los datos enviados son incorrectos o están incompletos. Revisa los campos del formulario."
            case 401:
                return "Credenciales inválidas o sesión expirada."
            case 403:
                return "No tienes autorización para realizar esta acción."
            case 404:
                return "El recurso o usuario solicitado no existe."
            case 409:
                return "Existe un conflicto con la información proporcionada (por ejemplo, curso duplicado)."
            case 422:
                return "Los datos ingresados no superaron la validación del servidor."
            case 429:
                return "Demasiados intentos. Por favor espera unos minutos."
            case 500:
            case 502:
            case 503:
                return "Error interno del servidor. Por favor intenta más tarde."
            default:
                return defaultFallback
        }
    }

    if (err instanceof Error) {
        for (const item of COMMON_ENGLISH_PHRASES) {
            if (item.pattern.test(err.message)) {
                return item.translation
            }
        }
        return err.message || defaultFallback
    }

    if (typeof err === "string") {
        for (const item of COMMON_ENGLISH_PHRASES) {
            if (item.pattern.test(err)) {
                return item.translation
            }
        }
        return err
    }

    return defaultFallback
}

/**
 * Obtiene un título breve y descriptivo para la alerta de error.
 */
export function getApiErrorTitle(err: unknown, defaultTitle = "Error"): string {
    if (err instanceof ApiError) {
        if (err.status === 401) return "Acceso Denegado"
        if (err.status === 403) return "Sin Autorización"
        if (err.status === 404) return "No Encontrado"
        if (err.status === 409) return "Dato Duplicado"
        if (err.status === 400 || err.status === 422) return "Información Incompleta o Inválida"
        if (err.status === 429) return "Límite Alcanzado"
        if (err.status >= 500) return "Error del Servidor"
        if (err.title && err.title !== "Bad Request" && err.title !== "Unauthorized") {
            return err.title
        }
    }
    return defaultTitle
}
