"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Spinner } from "@workspace/ui/components/spinner"
import { useUpdateProfile } from "@/hooks/auth/use-account-security"
import { useMe } from "@/hooks/auth/use-me"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useAuthStore } from "@/store/auth-store"
import { Row } from "./account-ui"

function ProfileForm({ firstName: initialFirst, lastName: initialLast, avatarUrl }: { firstName: string; lastName: string; avatarUrl?: string | null }) {
    const [firstName, setFirstName] = useState(initialFirst)
    const [lastName, setLastName] = useState(initialLast)
    const update = useUpdateProfile()

    const changed = firstName.trim() !== initialFirst || lastName.trim() !== initialLast
    const valid = firstName.trim().length > 0 && lastName.trim().length > 0

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            await update.mutateAsync({ firstName: firstName.trim(), lastName: lastName.trim(), avatarUrl })
            sileo.success({ title: "Perfil actualizado", duration: 3000 })
        } catch (err) {
            sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-border bg-card p-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor="profile-first-name">Nombre</Label>
                    <Input id="profile-first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="profile-last-name">Apellido</Label>
                    <Input id="profile-last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
                </div>
            </div>
            <Button type="submit" disabled={!changed || !valid || update.isPending}>
                {update.isPending ? <Spinner /> : "Guardar cambios"}
            </Button>
        </form>
    )
}

export function ProfilePanel() {
    const user = useAuthStore((s) => s.user)
    const { data: me } = useMe()

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
                <Avatar size="lg">
                    <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-foreground">{user?.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
                </div>
            </div>
            {user && <ProfileForm key={user.publicId} firstName={user.firstName ?? ""} lastName={user.lastName ?? ""} avatarUrl={me?.avatarUrl} />}
            <Row title="Correo principal" description={user?.email || "—"} />
        </div>
    )
}
