export interface AssistantPageContext {
    /** Frase que le dice a la persona dónde está, por ejemplo "Estás en tu agenda.". */
    message: string
}

export interface AssistantContextData {
    /** Clase abierta, si la pantalla es de una clase. */
    className?: string
    classGrade?: string
    /** Documento de Lenio Lab abierto, si se conoce su nombre. */
    documentName?: string
}

const CLASS_SECTIONS: Record<string, string> = {
    students: "los estudiantes de",
    homeworks: "las tareas de",
    attendance: "la asistencia de",
    evaluations: "las evaluaciones de",
    planning: "la planeación de",
    announcements: "los anuncios de",
    anuncios: "los anuncios de",
    repository: "los archivos de",
    settings: "los ajustes de",
}

/** Qué pantalla de Lenio tiene abierta la persona. `path` es la ruta completa (`/w/<espacio>/...`). */
export function resolveAssistantContext(path: string, data: AssistantContextData = {}): AssistantPageContext {
    const segments = path.split("/").filter(Boolean)
    const area = segments[2] ?? ""

    if (area === "classes" && segments[3]) {
        const name = data.className ?? "esta clase"
        const withGrade = data.classGrade ? `${name} de ${data.classGrade}` : name
        const section = CLASS_SECTIONS[segments[4] ?? ""]
        return { message: section ? `Estás viendo ${section} tu clase ${withGrade}.` : `Estás en tu clase ${withGrade}.` }
    }
    if (area === "classes") return { message: "Estás viendo tus clases." }
    if (area === "my-schedule") return { message: "Estás en tu horario de clases." }
    if (area === "calendar" || area === "agenda") return { message: "Estás en tu agenda." }
    if (area === "lab" && segments[3]) {
        return { message: data.documentName ? `Estás en el documento “${data.documentName}”.` : "Estás en un documento de Lenio Lab." }
    }
    if (area === "lab") return { message: "Estás en Lenio Lab." }
    if (area === "repository") return { message: segments[3] ? "Estás en una carpeta de tus recursos." : "Estás en tus recursos." }
    if (area === "teams") return { message: "Estás en tus equipos." }
    if (area === "settings" || area === "academic" || area === "school-years") return { message: "Estás en la configuración del espacio." }
    if (area === "inbox" || area === "mensajes") return { message: "Estás en tus mensajes." }
    return { message: "Estás en tu espacio de Lenio." }
}
