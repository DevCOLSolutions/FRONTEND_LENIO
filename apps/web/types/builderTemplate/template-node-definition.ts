import type { LucideIcon } from "lucide-react"
import { TemplateNodeType } from "./template-node-type"
import { TemplateNodePropsMap } from "./template-node-props-map"
import { TemplateNodeLayout } from "./template-layout"
import { TemplateNodeStyle } from "./template-style"

export interface TemplateNodeDefinition<T extends TemplateNodeType = TemplateNodeType> {
    type: T
    displayName: string
    icon: LucideIcon
    canHaveChildren: boolean
    defaultLayout: TemplateNodeLayout
    defaultStyle: TemplateNodeStyle
    defaultProps: TemplateNodePropsMap[T] // ← el cambio clave
}

export type TemplateNodeDefinitions = {
    [K in TemplateNodeType]: TemplateNodeDefinition<K>
}