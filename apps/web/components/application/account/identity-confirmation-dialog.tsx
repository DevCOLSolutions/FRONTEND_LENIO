"use client"

import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api/client"
import { useIdentityConfirmationStore } from "@/store/identity-confirmation-store"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"

const messageOf = (error: unknown) => (error instanceof Error && error.message ? error.message : "Inténtalo otra vez en un momento.")

/** Pide un código antes de un cambio delicado en la cuenta (correos o Google). */
export function IdentityConfirmationDialog() {
    const open = useIdentityConfirmationStore((state) => state.open)
    const finish = useIdentityConfirmationStore((state) => state.finish)

    return (
        <Dialog open={open} onOpenChange={(next) => !next && finish(false)}>
            <DialogContent className="sm:max-w-sm">{open && <ConfirmationForm onConfirmed={() => finish(true)} />}</DialogContent>
        </Dialog>
    )
}

function ConfirmationForm({ onConfirmed }: { onConfirmed: () => void }) {
    const [method, setMethod] = useState<"totp" | "email" | null>(null)
    const [code, setCode] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        apiClient
            .get<{ method: "totp" | "email" }>("/auth/confirmation")
            .then((status) => setMethod(status.method))
            .catch((err) => setError(messageOf(err)))
    }, [])

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true)
        setError("")
        try {
            await action()
        } catch (err) {
            setError(messageOf(err))
        } finally {
            setBusy(false)
        }
    }

    const sendCode = () => run(() => apiClient.post("/auth/confirmation/send-code"))

    return (
        <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
                e.preventDefault()
                void run(async () => {
                    await apiClient.post("/auth/confirmation", { code: code.trim() })
                    onConfirmed()
                })
            }}
        >
            <DialogHeader>
                <DialogTitle>Confirmemos que eres tú</DialogTitle>
                <DialogDescription>
                    {method === "email"
                        ? "Pide un código a tu correo principal y escríbelo aquí."
                        : "Escribe el código de tu app autenticadora o uno de recuperación."}
                </DialogDescription>
            </DialogHeader>
            {method === "email" && (
                <Button type="button" variant="outline" disabled={busy} onClick={() => void sendCode()}>
                    Enviar código a mi correo
                </Button>
            )}
            <Input
                aria-label="Código de confirmación"
                autoComplete="one-time-code"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Código"
            />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy || !method || !code.trim()}>
                Confirmar
            </Button>
        </form>
    )
}
