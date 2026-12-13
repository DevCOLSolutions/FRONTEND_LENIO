import { nanoid } from "nanoid"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplateNodeStyle } from "@/types/builderTemplate/node/template-style"
import { TEMPLATE_NODE_DEFINITIONS, TemplateNodeDefinitionsRegistry } from "./template-node-registry"
import { NodePlacement } from "@/types/builderTemplate/node/node-placement"

type NodeOfType<T extends TemplateNodeType> = Extract<TemplateNode, { type: T }>

interface CreateNodeOverrides<T extends TemplateNodeType> {
    style?: Partial<TemplateNodeStyle>
    placement?: Partial<NodePlacement>
    props?: Partial<TemplateNodeDefinitionsRegistry[T]["defaultProps"]>
    children?: TemplateNode[]
}

export function createNode<T extends TemplateNodeType>(
    type: T,
    overrides?: CreateNodeOverrides<T>
): NodeOfType<T> {
    const def = TEMPLATE_NODE_DEFINITIONS[type]

    const base = {
        id: nanoid(),
        placement: {
            row: 1,
            column: 1,
            rowSpan: def.defaultPlacement.rowSpan ?? 1,
            colSpan: def.defaultPlacement.colSpan ?? 12,
            ...overrides?.placement,
        },
        style: { ...def.defaultStyle, ...overrides?.style },
        props: { ...def.defaultProps, ...overrides?.props },

    }

    if (type === "section") {
        return {
            ...base,
            type: "section",
            children: overrides?.children ?? [],
        } as unknown as NodeOfType<T>
    }

    return {
        ...base,
        type,
    } as unknown as NodeOfType<T>
}

// Clona un subárbol asignando nuevos ids a cada nodo, recursivamente.
// Se usa para "insertar por copia" — pegar desde clipboard, insertar
// un componente de biblioteca, o duplicar un nodo existente.
export function clonarConNuevosIds(node: TemplateNode): TemplateNode {
    const nuevoId = nanoid()

    if (node.type === "section") {
        return {
            ...node,
            id: nuevoId,
            children: node.children.map(clonarConNuevosIds),
        }
    }

    return { ...node, id: nuevoId } as TemplateNode
}