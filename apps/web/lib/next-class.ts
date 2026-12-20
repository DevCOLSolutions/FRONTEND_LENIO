export interface SlotLike {
    dayNumber: number
    startTime: string
    endTime: string
    room?: string | null
}

export interface NextClass {
    date: Date
    /** 0 = hoy, 1 = mañana… */
    offset: number
    slot: SlotLike
}

const hhmm = (t: string) => t.slice(0, 5)

/** Próxima franja de un horario semanal (1 = lunes … 7 = domingo). Hoy cuenta si la franja aún no termina. */
export function findNextClass(slots: SlotLike[], now: Date): NextClass | null {
    if (slots.length === 0) return null
    const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    for (let offset = 0; offset <= 7; offset++) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
        const dow = ((date.getDay() + 6) % 7) + 1
        const todays = slots
            .filter((s) => s.dayNumber === dow && (offset > 0 || hhmm(s.endTime) > nowTime))
            .sort((a, b) => hhmm(a.startTime).localeCompare(hhmm(b.startTime)))
        if (todays[0]) return { date, offset, slot: todays[0] }
    }
    return null
}

export const timeLabel = (t: string) => {
    const [h = "0", m = "00"] = hhmm(t).split(":")
    const hour = Number(h)
    const suffix = hour >= 12 ? "p. m." : "a. m."
    return `${hour % 12 === 0 ? 12 : hour % 12}:${m} ${suffix}`
}

export function dayLabel(next: NextClass): string {
    if (next.offset === 0) return "Hoy"
    if (next.offset === 1) return "Mañana"
    const name = next.date.toLocaleDateString("es-CO", { weekday: "long" })
    return name.charAt(0).toUpperCase() + name.slice(1)
}

/** "Vence hoy / mañana / en 3 días / el 28 dic" para una fecha límite. */
export function dueLabel(due: string, now: Date): string {
    const d = new Date(due)
    const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
    const days = Math.round((start(d) - start(now)) / 86_400_000)
    if (days < 0) return "Vencida"
    if (days === 0) return "Vence hoy"
    if (days === 1) return "Vence mañana"
    if (days <= 6) return `Vence en ${days} días`
    return `Vence el ${d.toLocaleDateString("es-CO", { day: "numeric", month: "short" }).replace(".", "")}`
}
