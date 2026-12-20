"use client"

import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dynamic from "next/dynamic"
import { useState } from "react"
import { ApiError } from "@/lib/api/errors"
import { CLASS_SETUP_PROGRESS_KEY } from "@/lib/class-setup-progress"

/** Las herramientas de TanStack Query solo aparecen si se pide con NEXT_PUBLIC_QUERY_DEVTOOLS=true en .env.local. */
const SHOW_DEVTOOLS = process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_QUERY_DEVTOOLS === "true"

const ReactQueryDevtools = SHOW_DEVTOOLS
    ? dynamic(() => import("@tanstack/react-query-devtools").then((m) => m.ReactQueryDevtools), { ssr: false })
    : () => null

export function QueryProvider({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => {
        const client: QueryClient = new QueryClient({
            // Cualquier cambio guardado puede mover el progreso de configuración de una clase: se vuelve a pedir solo
            mutationCache: new MutationCache({
                onSuccess: () => {
                    void client.invalidateQueries({ queryKey: [CLASS_SETUP_PROGRESS_KEY] })
                },
            }),
            defaultOptions: {
                queries: {
                    staleTime: 1000 * 60 * 5, // 5 minutos
                    gcTime: 1000 * 60 * 30, // 30 minutos de retención en memoria
                    // Un error del cliente (404, 400, 403…) no mejora al repetirlo: solo se reintenta una vez ante fallos de red o del servidor.
                    retry: (failureCount, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 1,
                    refetchOnWindowFocus: false,
                },
            },
        })
        return client
    })

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {SHOW_DEVTOOLS && <ReactQueryDevtools initialIsOpen={false} />}
        </QueryClientProvider>
    )
}
