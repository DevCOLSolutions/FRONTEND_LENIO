"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@workspace/ui/components/button"
import { sharingApi } from "@/lib/repository/sharing-api"

/** Canjea el enlace que recibió el usuario y lo lleva a lo que le compartieron. */
export function AcceptShareLink({ token }: { token: string }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const queryClient = useQueryClient()
    const [error, setError] = useState<string | null>(null)
    // Evita canjear dos veces en desarrollo (React monta los efectos dos veces).
    const started = useRef(false)

    useEffect(() => {
        if (started.current) return
        started.current = true
        sharingApi
            .acceptLink(token)
            .then((node) => {
                queryClient.invalidateQueries({ queryKey: ["repository-shared-with-me"] })
                router.replace(node.type === "folder" ? `/w/${nanoId}/repository/${node.id}` : `/w/${nanoId}/repository/shared`)
            })
            .catch((e: unknown) => setError(e instanceof Error && e.message ? e.message : "Este enlace ya no funciona."))
    }, [token, nanoId, router, queryClient])

    return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
            {error ? (
                <>
                    <h1 className="text-lg font-semibold text-foreground">No pudimos abrir el enlace</h1>
                    <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
                    <Button asChild className="h-10 px-4 text-sm">
                        <Link href={`/w/${nanoId}/repository`}>Ir al repositorio</Link>
                    </Button>
                </>
            ) : (
                <p className="text-sm text-muted-foreground">Abriendo lo que compartieron contigo…</p>
            )}
        </div>
    )
}
