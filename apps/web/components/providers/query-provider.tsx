"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import dynamic from "next/dynamic"
import { useState } from "react"

const ReactQueryDevtools =
    process.env.NODE_ENV === "development"
        ? dynamic(
              () =>
                  import("@tanstack/react-query-devtools").then(
                      (m) => m.ReactQueryDevtools
                  ),
              { ssr: false }
          )
        : () => null

export function QueryProvider({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 1000 * 60 * 5, // 5 minutos
                        gcTime: 1000 * 60 * 30, // 30 minutos de retención en memoria
                        retry: 1,
                        refetchOnWindowFocus: false,
                    },
                },
            })
    )

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {process.env.NODE_ENV === "development" && (
                <ReactQueryDevtools initialIsOpen={false} />
            )}
        </QueryClientProvider>
    )
}
