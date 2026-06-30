import { authHandlers } from "./auth"
import { repositorioHandlers } from "./repository"
import { workspaceHandlers } from "./workspace"

export const handlers = [...authHandlers, ...workspaceHandlers, ...repositorioHandlers]