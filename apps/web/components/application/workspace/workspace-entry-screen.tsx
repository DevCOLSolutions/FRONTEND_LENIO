import { LenioLoader } from "@/components/application/icons/lenio-loader"

/** Pantalla blanca con el logo animado que cubre todo mientras el espacio termina de cargar. */
export function WorkspaceEntryScreen({ firstName }: { firstName?: string }) {
    return (
        <div className="flex min-h-svh w-full items-center justify-center bg-background">
            <LenioLoader inline size={112} minHeight="auto" label={firstName ? `Estamos configurando tu espacio, ${firstName}` : "Estamos configurando tu espacio"} />
        </div>
    )
}
