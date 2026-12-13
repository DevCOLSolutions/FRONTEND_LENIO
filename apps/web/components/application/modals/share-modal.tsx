"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useModalStore } from "@/store/modal-store"
import { useState } from "react"
import { Check, Copy, Link, Mail } from "lucide-react"
import { Separator } from "@workspace/ui/components/separator"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"

const MOCK_LINK = "https://lenio.com.co/share/a8k2x9"

type Permission = "viewer" | "editor" | "commenter"

const permissions: { value: Permission; label: string; description: string }[] = [
    { value: "viewer", label: "Lector", description: "Solo puede ver" },
    { value: "commenter", label: "Comentarista", description: "Puede ver y comentar" },
    { value: "editor", label: "Editor", description: "Puede ver y editar" },
]

export function ShareModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const [email, setEmail] = useState("")
    const [permission, setPermission] = useState<Permission>("viewer")
    const [copied, setCopied] = useState(false)

    const handleShare = () => {
        if (!email.trim()) return
        console.log("Compartir:", data.resourceId, "con", email, "permiso:", permission)
        setEmail("")
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(MOCK_LINK)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <Dialog open={type === "share"} onOpenChange={close} >
            <DialogContent className="min-w-lg">
                <DialogHeader>
                    <DialogTitle>Compartir "{data.resourceName}"</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-5 py-2">

                    {/* Compartir por correo */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-md font-medium">
                            <Mail className="size-4" />
                            Invitar por correo
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Tu colega recibirá una invitación y necesitará una cuenta en Lenio para acceder.
                        </p>
                        <div className="flex gap-2">
                            <Input
                                type="email"
                                placeholder="correo@ejemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleShare()}
                                className="flex-1"
                            />
                            <Select
                                value={permission}
                                onValueChange={(v) => setPermission(v as Permission)}
                            >
                                <SelectTrigger className="w-fit shrink-0">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {permissions.map((p) => (
                                        <SelectItem key={p.value} value={p.value}>
                                            <div className="flex flex-col">
                                                <span>{p.label}</span>
                                                {/* <span className="text-xs text-muted-foreground">{p.description}</span> */}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={handleShare}
                                disabled={!email.trim()}
                                className="shrink-0"
                            >
                                Invitar
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Compartir por enlace */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-md font-medium">
                            <Link className="size-4" />
                            Enlace de acceso
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Cualquier persona con este enlace podrá ver el contenido en modo lectura.
                        </p>
                        <div className="flex gap-2">
                            <Input
                                readOnly
                                value={MOCK_LINK}
                                className="text-muted-foreground flex-1"
                            />
                            <Button
                                variant="outline"
                                onClick={handleCopy}
                                className="shrink-0"
                            >
                                {copied ? (
                                    <>
                                        <Check className="size-4" />
                                        Copiado
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-4" />
                                        Copiar
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                </div>
            </DialogContent>
        </Dialog>
    )
}