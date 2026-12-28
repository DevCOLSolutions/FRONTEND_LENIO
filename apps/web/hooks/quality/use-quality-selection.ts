import { usePathname, useRouter, useSearchParams } from "next/navigation"

const TABS = ["profile", "documents", "records", "history"] as const
export type QualityProcessTab = (typeof TABS)[number]

/** El proceso y la pestaña van en la dirección: al volver de un documento siguen abiertos. */
export function useQualitySelection(defaultTab: QualityProcessTab) {
    const params = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()
    const processId = params.get("process") ?? undefined
    const saved = params.get("tab")
    const tab = TABS.find((t) => t === saved) ?? defaultTab

    const go = (nextProcess: string, nextTab: QualityProcessTab) => router.replace(`${pathname}?process=${nextProcess}&tab=${nextTab}`, { scroll: false })
    return {
        processId,
        tab,
        select: (publicId: string) => go(publicId, tab),
        setTab: (next: QualityProcessTab) => processId && go(processId, next),
    }
}
