import { useEffect, useState } from "react"
import { todayLocal } from "@/lib/current-period"

/** La fecha de hoy ("YYYY-MM-DD"); se actualiza sola al pasar la medianoche, así lo que dependa del día cambia sin recargar. */
export function useToday(): string {
    const [today, setToday] = useState(todayLocal)
    useEffect(() => {
        const now = new Date()
        const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1)
        const id = setTimeout(() => setToday(todayLocal()), midnight.getTime() - now.getTime())
        return () => clearTimeout(id)
    }, [today])
    return today
}
