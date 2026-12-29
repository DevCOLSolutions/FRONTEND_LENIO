import type { EducationalStage } from "@/types/academic-hierarchy"
import { STAGE_LABELS } from "./stages"

/** Como la guarda el servidor: cada bloque con su hora de inicio y de fin. */
export interface SchoolShiftDto {
    name: string
    stages: EducationalStage[]
    /** 1 es lunes y 7 es domingo. */
    days: number[]
    blocks: { startTime: string; endTime: string; isBreak: boolean }[]
}

/** Como se edita: a qué hora empieza y cuánto dura cada bloque. Así las horas nunca se cruzan. */
export interface ShiftDraft {
    name: string
    stages: EducationalStage[]
    days: number[]
    start: string
    blocks: ShiftBlockDraft[]
}

export interface ShiftBlockDraft {
    minutes: number
    isBreak: boolean
}

export const WEEK_DAYS = [
    { number: 1, name: "Lunes" },
    { number: 2, name: "Martes" },
    { number: 3, name: "Miércoles" },
    { number: 4, name: "Jueves" },
    { number: 5, name: "Viernes" },
    { number: 6, name: "Sábado" },
]

const MAX_BLOCKS = 20
const MAX_MINUTES = 240
const DAY_MINUTES = 24 * 60

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const toTime = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

export const suggestedShift = (stages: EducationalStage[]): ShiftDraft => ({
    name: "Jornada única",
    stages,
    days: [1, 2, 3, 4, 5],
    start: "06:45",
    blocks: [55, 55, 30, 55, 55, 20, 55, 55].map((minutes) => ({ minutes, isBreak: minutes < 55 })),
})

/** Los bloques con su hora y su nombre: «1ª hora», «Descanso». */
export function timedBlocks(shift: ShiftDraft) {
    let clock = toMinutes(shift.start)
    let lesson = 0
    return shift.blocks.map((b) => {
        const startTime = toTime(clock)
        clock += b.minutes
        return { ...b, startTime, endTime: toTime(clock), label: b.isBreak ? "Descanso" : `${++lesson}ª hora` }
    })
}

export function toDraft(dto: SchoolShiftDto): ShiftDraft {
    const blocks: ShiftBlockDraft[] = []
    let previousEnd: number | null = null
    for (const b of dto.blocks) {
        const [start, end] = [toMinutes(b.startTime), toMinutes(b.endTime)]
        if (previousEnd !== null && start > previousEnd) blocks.push({ minutes: start - previousEnd, isBreak: true })
        blocks.push({ minutes: end - start, isBreak: b.isBreak })
        previousEnd = end
    }
    return { name: dto.name, stages: dto.stages, days: dto.days, start: dto.blocks[0]?.startTime.slice(0, 5) ?? "07:00", blocks }
}

export const toDto = (shift: ShiftDraft): SchoolShiftDto => ({
    name: shift.name.trim(),
    stages: shift.stages,
    days: shift.days,
    blocks: timedBlocks(shift).map((b) => ({ startTime: `${b.startTime}:00`, endTime: `${b.endTime}:00`, isBreak: b.isBreak })),
})

/** Cuántas horas de clase caben en la semana. */
export const lessonsPerWeek = (shift: Pick<SchoolShiftDto, "days" | "blocks"> | Pick<ShiftDraft, "days" | "blocks">) =>
    shift.days.length * shift.blocks.filter((b) => !b.isBreak).length

/** Un nivel está en una sola jornada: al elegirlo en una, sale de las demás. */
export const moveStage = (shifts: ShiftDraft[], index: number, stage: EducationalStage): ShiftDraft[] =>
    shifts.map((s, i) => {
        const others = s.stages.filter((x) => x !== stage)
        return i === index && !s.stages.includes(stage) ? { ...s, stages: [...others, stage] } : { ...s, stages: others }
    })

/** Qué falta para poder guardar, o `null` si está completo. */
export function shiftsProblem(shifts: ShiftDraft[], stages: EducationalStage[]): string | null {
    for (const s of shifts) {
        const name = s.name.trim()
        if (!name) return "Escribe el nombre de cada jornada."
        if (s.stages.length === 0) return `Elige los niveles de «${name}».`
        if (s.days.length === 0) return `Elige los días de «${name}».`
        if (!s.blocks.some((b) => !b.isBreak)) return `Agrega al menos una hora de clase a «${name}».`
        if (s.blocks.length > MAX_BLOCKS) return `«${name}» tiene más de ${MAX_BLOCKS} bloques.`
        if (s.blocks.some((b) => !Number.isInteger(b.minutes) || b.minutes < 5 || b.minutes > MAX_MINUTES))
            return `Cada bloque de «${name}» debe durar entre 5 y ${MAX_MINUTES} minutos.`
        if (toMinutes(s.start) + s.blocks.reduce((sum, b) => sum + b.minutes, 0) >= DAY_MINUTES) return `«${name}» termina después de medianoche.`
    }
    const missing = stages.filter((stage) => !shifts.some((s) => s.stages.includes(stage)))
    return missing.length > 0 ? `Falta la jornada de ${missing.map((s) => STAGE_LABELS[s] ?? s).join(", ")}.` : null
}
