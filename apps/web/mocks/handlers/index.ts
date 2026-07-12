import { authHandlers } from "./auth"
import { repositorioHandlers } from "./repository"
import { workspaceHandlers } from "./workspace"
import { clasesHandlers } from "./classes"
import { estudiantesHandlers } from "./studentClass"
import { tareasHandlers } from "./homeworks"
import { sesionesHandlers } from "./sesiones"
import { templatesHandlers } from "./builderFormat/templates"
import { templateVersionsHandlers } from "./builderFormat/template-versions"

export const handlers = [
    ...authHandlers,
    ...workspaceHandlers,
    ...repositorioHandlers,
    ...clasesHandlers,
    ...estudiantesHandlers,
    ...tareasHandlers,
    ...sesionesHandlers,
    ...templatesHandlers,
    ...templateVersionsHandlers,
]