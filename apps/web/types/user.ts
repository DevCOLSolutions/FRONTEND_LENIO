import { Workspace } from "./workspace"


export interface Me {
    id: string
    name: string
    email: string
    role: string
    workspaces: Workspace[]
    lastActiveWorkspace: string
}