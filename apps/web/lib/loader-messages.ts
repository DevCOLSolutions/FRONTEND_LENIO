/**
 * Lo que Lenio "dice" mientras algo carga. Cada frase pertenece a una o más áreas de la app y cada cargador pide
 * solo las de su área; la pantalla de entrada usa las marcadas como `entry`, en el orden de la lista.
 */
export type LoaderArea =
    | "general"
    | "classes"
    | "students"
    | "attendance"
    | "evaluations"
    | "planning"
    | "homeworks"
    | "announcements"
    | "classSettings"
    | "agenda"
    | "academic"
    | "lab"
    | "repository"
    | "teams"
    | "inbox"
    | "ai"
    | "workspaceSettings"

export interface LoaderMessage {
    text: string
    /** Cuánto se queda en pantalla antes de pasar a la siguiente, en milisegundos. */
    ms: number
}

interface CatalogEntry extends LoaderMessage {
    areas: LoaderArea[]
    /** Sale en la pantalla de entrada al espacio. */
    entry?: boolean
}

const CATALOG: CatalogEntry[] = [
    { text: "Estoy preparando tu espacio de trabajo…", ms: 1900, areas: ["general"], entry: true },
    { text: "Estoy abriendo tus clases…", ms: 1500, areas: ["classes"], entry: true },
    { text: "Estoy revisando tu año escolar…", ms: 1700, areas: ["academic"], entry: true },
    { text: "Estoy ordenando tu agenda de la semana…", ms: 1300, areas: ["agenda"], entry: true },
    { text: "Estoy buscando tus documentos más recientes…", ms: 2100, areas: ["lab"], entry: true },
    { text: "Estoy acomodando tus estudiantes en sus grupos…", ms: 1600, areas: ["students"], entry: true },
    { text: "Estoy consultando los periodos de tu año…", ms: 1400, areas: ["academic"], entry: true },
    { text: "Estoy repasando tus próximas evaluaciones…", ms: 1800, areas: ["evaluations"], entry: true },
    { text: "Estoy trayendo tus planeaciones…", ms: 2200, areas: ["planning"], entry: true },
    { text: "Estoy mirando qué tareas están por vencer…", ms: 1250, areas: ["homeworks"], entry: true },
    { text: "Estoy revisando tu horario de clases…", ms: 1650, areas: ["agenda"], entry: true },
    { text: "Estoy cargando tu repositorio de archivos…", ms: 1950, areas: ["repository"], entry: true },
    { text: "Estoy ordenando tus formatos de Lenio Lab…", ms: 1350, areas: ["lab"], entry: true },
    { text: "Estoy sincronizando tus equipos de trabajo…", ms: 2050, areas: ["teams"], entry: true },
    { text: "Estoy repasando los anuncios de tus clases…", ms: 1550, areas: ["announcements"], entry: true },
    { text: "Estoy preparando tu asistente de IA…", ms: 1750, areas: ["ai"], entry: true },
    { text: "Estoy encontrando los días no lectivos de tu calendario…", ms: 1450, areas: ["agenda", "academic"], entry: true },
    { text: "Estoy poniendo cada cosa en su lugar…", ms: 1850, areas: ["general"], entry: true },
    { text: "Estoy afinando los últimos detalles…", ms: 2000, areas: ["general"], entry: true },
    { text: "Ya casi: estoy abriendo tu espacio…", ms: 1100, areas: [], entry: true },
    { text: "Estoy repasando la lista de asistencia de tu clase…", ms: 1500, areas: ["attendance"] },
    { text: "Estoy revisando tu bandeja de entrada…", ms: 1500, areas: ["inbox"] },
    { text: "Estoy abriendo los ajustes de tu espacio…", ms: 1500, areas: ["workspaceSettings"] },
    { text: "Estoy abriendo la configuración de tu clase…", ms: 1500, areas: ["classSettings"] },
]

/**
 * Las frases de la pantalla de entrada, en orden: la primera saluda por el nombre y la última siempre es el cierre.
 * Si no hay nombre, la primera va sin saludo.
 */
export function entryMessages(firstName?: string): LoaderMessage[] {
    const name = firstName?.trim()
    return CATALOG.filter((entry) => entry.entry).map(({ text, ms }, index) => (index === 0 && name ? { text: `Hola, ${name}. ${text}`, ms } : { text, ms }))
}

/** Las frases de un área. Un área siempre tiene al menos una; si no, se usan las generales. */
export function messagesForArea(area: LoaderArea): LoaderMessage[] {
    const own = CATALOG.filter((entry) => entry.areas.includes(area)).map(({ text, ms }) => ({ text, ms }))
    return own.length > 0 ? own : messagesForArea("general")
}

/** El área de la app a la que lleva una dirección, para mostrar las frases correctas antes de que llegue la pantalla. */
export function loaderAreaForPath(pathname: string): LoaderArea {
    const segments = pathname.split("/").filter(Boolean)
    if (segments[0] !== "w") return "general"
    const [, , section, , tab] = segments
    switch (section) {
        case "classes":
            switch (tab) {
                case "announcements":
                case "anuncios":
                    return "announcements"
                case "attendance":
                    return "attendance"
                case "evaluations":
                    return "evaluations"
                case "homeworks":
                    return "homeworks"
                case "planning":
                    return "planning"
                case "repository":
                    return "repository"
                case "settings":
                    return "classSettings"
                case "students":
                    return "students"
                default:
                    return "classes"
            }
        case "agenda":
        case "calendar":
            return "agenda"
        case "academic":
        case "school-years":
            return "academic"
        case "lab":
            return "lab"
        case "repository":
            return "repository"
        case "teams":
            return "teams"
        case "inbox":
        case "mensajes":
            return "inbox"
        case "settings":
            return "workspaceSettings"
        default:
            return "general"
    }
}
