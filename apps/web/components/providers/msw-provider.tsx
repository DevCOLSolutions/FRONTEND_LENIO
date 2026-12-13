"use client"

import { useEffect, useState } from "react"

import { API_CONFIG } from "@/lib/config/api"

export function MswProvider({ children }: { children: React.ReactNode }) {
    const isMocksEnabled = process.env.NODE_ENV === "development" && API_CONFIG.USE_MOCKS
    const [ready, setReady] = useState(() => !isMocksEnabled)

    useEffect(() => {
        if (!isMocksEnabled) {
            return
        }

        import("@/mocks").then(({ initMocks }) => {
            initMocks()
                .then(() => setReady(true))
                .catch(() => setReady(true))
        }).catch(() => setReady(true))
    }, [isMocksEnabled])

    if (!ready) {
        return null
    }

    return <>{children}</>
}