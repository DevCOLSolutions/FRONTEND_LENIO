import { authHandlers } from "./auth"
import { repositorioHandlers } from "./repository"
import { workspaceHandlers } from "./workspace"
import { clasesHandlers } from "./classes"
import { estudiantesHandlers } from "./studentClass"
import { tareasHandlers } from "./homeworks"
import { sesionesHandlers } from "./sesiones"
import { templatesHandlers } from "./builderFormat/templates"
import { templateVersionsHandlers } from "./builderFormat/template-versions"
import { curriculumHandlers } from "./curriculum"
import { evaluationsHandlers } from "./evaluations"
import { agendaHandlers } from "./agenda"
import { onboardingHandlers } from "./onboarding"
import { academicSidebarHandlers } from "./academic-sidebar"

export const handlers = [
    ...authHandlers,
    ...onboardingHandlers,
    ...workspaceHandlers,
    ...repositorioHandlers,
    ...agendaHandlers,
    ...clasesHandlers,
    ...estudiantesHandlers,
    ...evaluationsHandlers,
    ...tareasHandlers,
    ...sesionesHandlers,
    ...templatesHandlers,
    ...templateVersionsHandlers,
    ...curriculumHandlers,
    ...academicSidebarHandlers,
]