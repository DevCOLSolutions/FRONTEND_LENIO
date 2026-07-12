import { TemplateVersion } from "@/types/builderTemplate/template-version"

export function obtenerVersionPublicada(versiones: TemplateVersion[]): TemplateVersion | undefined {
    return versiones.find((v) => v.status === "publicado")
}

export function obtenerBorradorActivo(versiones: TemplateVersion[]): TemplateVersion | undefined {
    return versiones.find((v) => v.status === "borrador")
}