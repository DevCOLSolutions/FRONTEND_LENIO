import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { GENERAL_TEMPLATE_KINDS, TEMPLATE_KINDS, type TemplateKindDefinition } from "@/lib/builderTemplate/template-kind"

/** Las clases de documento que la persona puede crear aquí: el boletín solo lo diseña quien organiza lo académico de un colegio. */
export function useTemplateKinds(): TemplateKindDefinition[] {
    const isInstitutional = useIsInstitutionalWorkspace()
    const canManage = useSchoolPermission("ManageAcademics")
    return isInstitutional && canManage ? TEMPLATE_KINDS : GENERAL_TEMPLATE_KINDS
}
