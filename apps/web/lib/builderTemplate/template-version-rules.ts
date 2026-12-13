import { TemplateVersion } from "@/types/builderTemplate/template-version"

export function obtenerVersionPublicada(versiones: TemplateVersion[]): TemplateVersion | undefined {
    return versiones.find((v) => v.status === "published")
}

export function obtenerBorradorActivo(versiones: TemplateVersion[]): TemplateVersion | undefined {
    return versiones.find((v) => v.status === "draft")
}