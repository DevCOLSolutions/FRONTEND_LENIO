"use client"

import { useState } from "react"
import { Link2, Mail, Users } from "lucide-react"
import { fileNotices } from "@/lib/repository-notices"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenuItem, DropdownMenuSeparator } from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { useShareLink, useShareWithEmail } from "@/hooks/repository/use-sharing"
import { useSetNodeVisibility } from "@/hooks/repository/use-node-visibility"
import { useWorkspaceStore } from "@/store/workspace-store"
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
    const setVisibility = useSetNodeVisibility()
    const role = (useWorkspaceStore((state) => state.active?.myRole) ?? "").toLowerCase()
    const canPublish = role === "owner" || role === "admin"

    const copyLink = async () => {
        try {
            const { url } = await shareLink.mutateAsync(nodeId)
            await navigator.clipboard.writeText(url)
            fileNotices.linkCopied(node.name)
        } catch (error) {
            fileNotices.linkCopyFailed(messageOf(error, "Inténtalo otra vez en un momento."))
        }
    }

    const sendEmail = async () => {
        const address = email.trim()
        if (!address || shareWithEmail.isPending) return
        try {
            const share = await shareWithEmail.mutateAsync({ nodeId, email: address })
            setEmail("")
            fileNotices.shared(address, node.name, share.status === "pending")
        } catch (error) {
            fileNotices.shareFailed(messageOf(error, "Revisa el correo e inténtalo otra vez."))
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
            {canPublish && (
                <DropdownMenuItem
                    disabled={setVisibility.isPending}
                    onSelect={() => setVisibility.mutate({ nodeId, name: node.name, visibleToAll: !node.isVisibleToAll })}
                >
                    <Users />
                    {node.isVisibleToAll ? "Dejar de mostrar a todos" : "Visible para todos"}
                </DropdownMenuItem>
            )}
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
