import { authHandlers } from "./auth"
import { repositorioHandlers } from "./repository"
import { workspaceHandlers } from "./workspace"
import { clasesHandlers } from "./classes"
import { estudiantesHandlers } from "./studentClass"
import { tareasHandlers } from "./homeworks"

export const handlers = [
    ...authHandlers,
    ...workspaceHandlers,
    ...repositorioHandlers,
    ...clasesHandlers,
    ...estudiantesHandlers,
    ...tareasHandlers
]