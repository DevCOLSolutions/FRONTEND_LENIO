"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { LoaderText } from "@/components/application/icons/loader-message"

/** Velocidad del logo en esta pantalla: más pausada que en los demás cargadores. */
const LOGO_SPEED = 0.55

/**
 * Pantalla con el color del rail lateral y el logo animado que cubre todo mientras el espacio termina de cargar.
 * `message` es lo que Lenio dice en ese momento; sin frase solo se ve el logo (todavía no se sabe el nombre).
 */
export function WorkspaceEntryScreen({ message }: { message?: string }) {
    return (
        <div className="flex min-h-svh w-full items-center justify-center bg-shell">
            <LenioLoader inline size={112} minHeight="auto" speed={LOGO_SPEED} label={<LoaderText text={message} />} />
        </div>
    )
}
