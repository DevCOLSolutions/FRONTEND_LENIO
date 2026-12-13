"use client"

import { useState, useEffect, useCallback } from "react"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export interface StudentCodeConsecutiveConfig {
    prefix: string
    nextNumber: number
    padding: number // 0 = sin ceros a la izquierda, 3 = 001, 4 = 0001, 5 = 00001
    suffix: string
    autoAssign: boolean
}

export const DEFAULT_CONSECUTIVE_CONFIG: StudentCodeConsecutiveConfig = {
    prefix: "EST-",
    nextNumber: 1,
    padding: 4,
    suffix: "",
    autoAssign: true,
}

export function formatStudentCode(config: StudentCodeConsecutiveConfig, numberOverride?: number): string {
    const num = Math.max(1, numberOverride ?? config.nextNumber ?? 1)
    const numStr = config.padding > 0 ? String(num).padStart(config.padding, "0") : String(num)
    return `${config.prefix || ""}${numStr}${config.suffix || ""}`
}

function getStorageKey(wsId: string): string {
    return `lenio_student_code_consecutive_${wsId || "default"}`
}

export function useStudentCodeConsecutive() {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = routeParams?.nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || activeWorkspace?.id || "default"

    const [config, setConfig] = useState<StudentCodeConsecutiveConfig>(() => {
        if (typeof window === "undefined") return DEFAULT_CONSECUTIVE_CONFIG
        try {
            const raw = localStorage.getItem(getStorageKey(wsId))
            if (raw) {
                const parsed = JSON.parse(raw)
                return {
                    ...DEFAULT_CONSECUTIVE_CONFIG,
                    ...parsed,
                    nextNumber: Math.max(1, Number(parsed.nextNumber) || 1),
                    padding: Math.max(0, Number(parsed.padding) || 0),
                }
            }
        } catch {
            // fallback
        }
        return DEFAULT_CONSECUTIVE_CONFIG
    })

    // Sincronizar si cambia de workspace
    useEffect(() => {
        if (typeof window === "undefined") return
        try {
            const raw = localStorage.getItem(getStorageKey(wsId))
            if (raw) {
                const parsed = JSON.parse(raw)
                setConfig({
                    ...DEFAULT_CONSECUTIVE_CONFIG,
                    ...parsed,
                    nextNumber: Math.max(1, Number(parsed.nextNumber) || 1),
                    padding: Math.max(0, Number(parsed.padding) || 0),
                })
                return
            }
        } catch {
            // fallback
        }
        setConfig(DEFAULT_CONSECUTIVE_CONFIG)
    }, [wsId])

    const updateConfig = useCallback(
        (updated: Partial<StudentCodeConsecutiveConfig>) => {
            setConfig((prev) => {
                const next: StudentCodeConsecutiveConfig = {
                    ...prev,
                    ...updated,
                    nextNumber: updated.nextNumber !== undefined ? Math.max(1, Number(updated.nextNumber) || 1) : prev.nextNumber,
                    padding: updated.padding !== undefined ? Math.max(0, Number(updated.padding) || 0) : prev.padding,
                }
                if (typeof window !== "undefined") {
                    try {
                        localStorage.setItem(getStorageKey(wsId), JSON.stringify(next))
                    } catch {
                        // ignore quota errors
                    }
                }
                return next
            })
        },
        [wsId]
    )

    const advanceConsecutive = useCallback(() => {
        let assignedCode = ""
        setConfig((prev) => {
            assignedCode = formatStudentCode(prev)
            const next: StudentCodeConsecutiveConfig = {
                ...prev,
                nextNumber: prev.nextNumber + 1,
            }
            if (typeof window !== "undefined") {
                try {
                    localStorage.setItem(getStorageKey(wsId), JSON.stringify(next))
                } catch {
                    // ignore
                }
            }
            return next
        })
        return assignedCode
    }, [wsId])

    const nextCode = formatStudentCode(config)

    const previewCodeFor = useCallback(
        (num?: number) => {
            return formatStudentCode(config, num)
        },
        [config]
    )

    return {
        config,
        nextCode,
        updateConfig,
        advanceConsecutive,
        previewCodeFor,
    }
}
