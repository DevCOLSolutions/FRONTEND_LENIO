"use client"

import { IdentityBlock } from "./identity-block"
import { AcademicBlock } from "./academic-block"
import { RepositoryBlock } from "./repository-block"
import { MembersBlock } from "./members-block"
import { StartupWorkspaceBlock } from "./startup-workspace-block"
import { SettingsBlock, SettingsGroup } from "./settings-block"

export function SpaceSection() {
    return (
        <SettingsGroup>
            <SettingsBlock title="General" description="El nombre, la imagen y los colores con los que identificas este espacio.">
                <IdentityBlock />
            </SettingsBlock>
            <SettingsBlock title="Miembros" description="Quiénes tienen acceso a este espacio y con qué rol.">
                <MembersBlock />
            </SettingsBlock>
            <SettingsBlock title="Inicio" description="Qué espacio se abre cuando entras a Lenio.">
                <StartupWorkspaceBlock />
            </SettingsBlock>
            <SettingsBlock title="Preferencias académicas" description="Cómo se evalúa en este espacio: lo que guardas aquí se reutiliza en tus clases.">
                <AcademicBlock />
            </SettingsBlock>
            <SettingsBlock title="Repositorio" description="Dónde se guardan y qué pasa con tus recursos.">
                <RepositoryBlock />
            </SettingsBlock>
        </SettingsGroup>
    )
}
