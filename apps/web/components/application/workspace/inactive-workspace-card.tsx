"use client"

import Image from "next/image"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"

import type { InactiveStatus } from "@/lib/workspace-status"

const TITLE: Record<InactiveStatus, string> = {
    Suspended: "Este espacio está suspendido",
    Archived: "Este espacio está archivado",
}

interface InactiveWorkspaceCardProps {
    workspaceName?: string
    status: InactiveStatus
    /** Solo la persona propietaria puede reactivarlo. */
    isOwner: boolean
    /** Nombre de otro espacio activo al que puede ir, si lo hay. */
    otherWorkspaceName?: string
    busy?: boolean
    errorMessage?: string | null
    onReactivate: () => void
    onGoToOther: () => void
}

/** Se muestra en lugar del espacio cuando está suspendido o archivado: ahí no se puede trabajar, solo reactivarlo. */
export function InactiveWorkspaceCard({
    workspaceName,
    status,
    isOwner,
    otherWorkspaceName,
    busy = false,
    errorMessage,
    onReactivate,
    onGoToOther,
}: InactiveWorkspaceCardProps) {
    return (
        <Dialog open>
            <DialogContent
                showCloseButton={false}
                showGlow
                onInteractOutside={(event) => event.preventDefault()}
                onEscapeKeyDown={(event) => event.preventDefault()}
                className="h-[22rem] sm:max-w-md"
            >
                <DialogHeader className="items-center gap-3 text-center">
                    <Image src="/LogoLenioSVG.svg" alt="" width={56} height={56} priority className="mx-auto" />
                    <DialogTitle className="text-lg font-semibold">{TITLE[status]}</DialogTitle>
                    <DialogDescription>
                        {workspaceName ? <span className="font-medium text-foreground">{workspaceName}</span> : "El espacio"} conserva todos sus datos, pero por
                        ahora nadie puede trabajar en él.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                    <p className="text-xs text-muted-foreground">
                        {isOwner
                            ? "Puedes reactivarlo cuando quieras y todo volverá a estar como lo dejaron."
                            : "Pídele a quien es propietario del espacio que lo reactive."}
                    </p>
                    {errorMessage && (
                        <p role="alert" className="text-xs text-destructive">
                            {errorMessage}
                        </p>
                    )}
                </div>

                <DialogFooter>
                    {otherWorkspaceName && (
                        <Button variant="outline" onClick={onGoToOther} disabled={busy}>
                            Ir a {otherWorkspaceName}
                        </Button>
                    )}
                    {isOwner && (
                        <Button onClick={onReactivate} disabled={busy} className="gap-2">
                            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                            Reactivar espacio
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
