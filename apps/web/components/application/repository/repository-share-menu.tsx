"use client"

import { useState } from "react"
import { Link2, Mail } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenuItem, DropdownMenuSeparator } from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { useShareLink, useShareWithEmail } from "@/hooks/repository/use-sharing"
import type { RepoNode } from "@/types/RepoNode"

const messageOf = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback)

/**
 * Opciones para compartir un archivo o carpeta: copiar el enlace o escribir un correo.
 * Va dentro de un menú desplegable.
 */
export function RepositoryShareMenuItems({ node }: { node: RepoNode }) {
    const nodeId = node.publicId || node.id
    const shareLink = useShareLink()
    const shareWithEmail = useShareWithEmail()
    const [email, setEmail] = useState("")

    const copyLink = async () => {
        try {
            const { url } = await shareLink.mutateAsync(nodeId)
            await navigator.clipboard.writeText(url)
            sileo.success({ title: "Enlace copiado", description: "Quien lo abra con su cuenta de Lenio podrá ver «" + node.name + "»." })
        } catch (error) {
            sileo.error({ title: "No se pudo copiar el enlace", description: messageOf(error, "Inténtalo de nuevo en un momento.") })
        }
    }

    const sendEmail = async () => {
        const address = email.trim()
        if (!address || shareWithEmail.isPending) return
        try {
            const share = await shareWithEmail.mutateAsync({ nodeId, email: address })
            setEmail("")
            sileo.success(
                share.status === "pending"
                    ? { title: "Invitación enviada", description: `${address} recibirá un correo para ver «${node.name}».` }
                    : { title: "Compartido", description: `${address} ya puede ver «${node.name}».` }
            )
        } catch (error) {
            sileo.error({ title: "No se pudo compartir", description: messageOf(error, "Revisa el correo e inténtalo de nuevo.") })
        }
    }

    return (
        <>
            {/* preventDefault evita que el menú se cierre antes de copiar */}
            <DropdownMenuItem
                disabled={shareLink.isPending}
                onSelect={(e) => {
                    e.preventDefault()
                    void copyLink()
                }}
            >
                <Link2 />
                Copiar enlace
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form
                className="flex flex-col gap-2 p-2"
                onSubmit={(e) => {
                    e.preventDefault()
                    void sendEmail()
                }}
                // El menú captura el teclado para buscar opciones; el campo lo necesita para escribir
                onKeyDown={(e) => e.stopPropagation()}
            >
                <label htmlFor={`share-email-${nodeId}`} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Mail className="size-3.5" />
                    Compartir por correo
                </label>
                <Input
                    id={`share-email-${nodeId}`}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                />
                <Button type="submit" disabled={shareWithEmail.isPending || !email.trim()}>
                    {shareWithEmail.isPending ? "Enviando..." : "Enviar"}
                </Button>
            </form>
        </>
    )
}
