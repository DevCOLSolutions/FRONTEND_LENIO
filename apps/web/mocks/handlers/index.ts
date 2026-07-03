import { authHandlers } from "./auth"
import { repositorioHandlers } from "./repository"
import { workspaceHandlers } from "./workspace"
import { clasesHandlers } from "./classes"

export const handlers = [...authHandlers, ...workspaceHandlers, ...repositorioHandlers, ...clasesHandlers]