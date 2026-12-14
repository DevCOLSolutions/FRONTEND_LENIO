import { TemplateNode } from "@/types/builderTemplate/template-node";

export function esDiligenciable(node: TemplateNode): boolean {
    switch (node.type) {
        case "signature":
            return node.props.captura.tipo !== "ninguna"
        case "input":
        case "textarea":
        case "checkbox":
        case "date":
        case "choice":
        case "trueFalse":
        case "cloze":
            return true
        case "codigoNumeracion":
            return !node.props.autoAsignar
        default:
            return false
    }
}