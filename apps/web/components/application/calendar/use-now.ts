import { useEffect, useRef, useState } from "react"

/** Alto de cada hora (px) en la vista semanal. Todo lo demás se calcula a partir de este valor. */
export const WEEK_HOUR_HEIGHT = 48
/** Alto de cada hora (px) en la vista diaria. */
export const DAY_HOUR_HEIGHT = 64

/** La hora actual, refrescada cada minuto (para mover la línea de "ahora"). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

/** Posición vertical (px) de una hora del día dentro de la cuadrícula. */
export function hourOffset(date: Date, hourHeight: number): number {
  return (date.getHours() + date.getMinutes() / 60) * hourHeight
}

/**
 * Al abrir la vista, deja la hora actual centrada. Si la cabecera es fija, se marca con
 * `data-calendar-header` para descontar su alto del área visible.
 */
export function useScrollToNow(hourHeight: number) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const headerHeight = el.querySelector<HTMLElement>("[data-calendar-header]")?.offsetHeight ?? 0
    const visible = el.clientHeight - headerHeight
    el.scrollTop = Math.max(0, hourOffset(new Date(), hourHeight) - visible / 2)
  }, [hourHeight])
  return ref
}
