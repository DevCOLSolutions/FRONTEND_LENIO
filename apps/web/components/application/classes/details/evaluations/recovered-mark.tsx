import { recoveryText } from "@/lib/period-recovery"
import type { PeriodRecovery } from "@/types/period-recovery"

interface RecoveredMarkProps {
    recovery: PeriodRecovery | null | undefined
    finalGrade: number
    decimals: number
}

/** La «R» de una definitiva recuperada. Al pasar el cursor cuenta con cuánto perdió y cuánto sacó. */
export function RecoveredMark({ recovery, finalGrade, decimals }: RecoveredMarkProps) {
    if (!recovery) return null
    const text = recoveryText(recovery, finalGrade, decimals)
    return (
        <abbr title={text} aria-label={text} className="ml-1 cursor-help text-xs font-semibold text-primary no-underline">
            R
        </abbr>
    )
}
