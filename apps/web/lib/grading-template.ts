import { formatScore, parseScore } from "@/lib/ai/grading-card"
import { lenioPalette } from "@/lib/palette"
import type { GradingTemplateDto } from "@/types/gradebook"

export type ScaleKind = "Numeric" | "Percentage" | "Qualitative"

export const SCALE_KINDS: { value: ScaleKind; label: string; hint: string }[] = [
  { value: "Numeric", label: "Numérica", hint: "Notas con números, como de 1 a 5." },
  { value: "Percentage", label: "Porcentual", hint: "Notas expresadas como porcentaje." },
  { value: "Qualitative", label: "Cualitativa", hint: "Valoraciones por nivel, como Superior o Alto." },
]

export const NAME_MAX = 100
export const LEVEL_NAME_MAX = 40
export const SHORT_CODE_MAX = 4
export const MAX_LEVELS = 8
export const DECIMAL_CHOICES = [0, 1, 2]

const SCALE_BY_NUMBER: Record<number, ScaleKind> = { 1: "Numeric", 2: "Percentage", 3: "Qualitative" }

/** El servidor manda el tipo de escala como texto o como número según el endpoint. */
export function scaleKindOf(value: unknown): ScaleKind {
  if (typeof value === "number") return SCALE_BY_NUMBER[value] ?? "Numeric"
  if (typeof value === "string") {
    const found = SCALE_KINDS.find((k) => k.value.toLowerCase() === value.toLowerCase())
    if (found) return found.value
  }
  return "Numeric"
}

export const scaleKindLabel = (value: unknown) => SCALE_KINDS.find((k) => k.value === scaleKindOf(value))!.label

export interface LevelForm {
  key: string
  name: string
  shortCode: string
  min: string
  max: string
  colorHex: string
}

export interface TemplateForm {
  name: string
  description: string
  scaleType: ScaleKind
  min: string
  max: string
  passing: string
  /** Vacío hasta que la persona lo elige. */
  decimals: string
  isDefault: boolean
  levels: LevelForm[]
}

export interface TemplateErrors {
  name?: string
  min?: string
  max?: string
  passing?: string
  decimals?: string
  levels?: string
  /** Error por nivel, por su `key`. */
  level: Record<string, string>
}

/** Formulario vacío: la escala y los decimales los define la persona, no se inventan. */
export function emptyTemplateForm(): TemplateForm {
  return { name: "", description: "", scaleType: "Numeric", min: "", max: "", passing: "", decimals: "", isDefault: false, levels: [] }
}

let levelCounter = 0
export const newLevelKey = () => `level-${++levelCounter}`

export function newLevel(index: number): LevelForm {
  return { key: newLevelKey(), name: "", shortCode: "", min: "", max: "", colorHex: lenioPalette[index % lenioPalette.length]!.hex }
}

/** "Sin clases todavía", "1 clase" o "3 clases". */
export const usageLabel = (count: number) => (count === 0 ? "Sin clases todavía" : `${count} ${count === 1 ? "clase" : "clases"}`)

/** Lo que se le dice a la persona al eliminar: cuántas clases usan la escala y que no cambian. */
export function deleteUsageMessage(count: number | undefined): string {
  if (!count) return "Las clases que ya la usan no cambian."
  return count === 1 ? "Una clase la usa y seguirá igual." : `${count} clases la usan y seguirán igual.`
}

/** true si la escala trae un rango numérico propio; si no, solo define niveles y el rango lo elige cada clase. */
export function hasFixedRange(template: Pick<GradingTemplateDto, "minGrade" | "maxGrade">): boolean {
  return typeof template.minGrade === "number" && typeof template.maxGrade === "number" && template.minGrade < template.maxGrade
}

/** Convierte una plantilla del servidor al formulario de edición. */
export function fromTemplate(template: GradingTemplateDto): TemplateForm {
  const fixed = hasFixedRange(template)
  const decimals = template.decimalPlaces ?? 1
  const score = (value: number | null | undefined) => (fixed && typeof value === "number" ? formatScore(value, decimals) : "")
  return {
    name: template.name,
    description: template.description ?? "",
    scaleType: scaleKindOf(template.scaleType ?? template.gradingScaleType),
    min: score(template.minGrade),
    max: score(template.maxGrade),
    passing: score(template.passingGrade),
    decimals: fixed ? String(decimals) : "",
    isDefault: Boolean(template.isDefault),
    levels: (template.performanceLevels ?? []).map((l) => ({
      key: newLevelKey(),
      name: l.name,
      shortCode: l.shortCode ?? "",
      min: score(l.minScore),
      max: score(l.maxScore),
      colorHex: l.colorHex,
    })),
  }
}

const units = (value: number, decimals: number) => Math.round(value * 10 ** decimals)

/** Revisa el formulario. Los niveles, si hay, deben cubrir la escala completa sin cruces ni huecos. */
/** Sin rango: ni la escala, ni los decimales, ni los niveles traen números. La escala solo define los niveles. */
export function isLevelsOnly(form: TemplateForm): boolean {
  return form.levels.length > 0 && [form.min, form.max, form.passing, form.decimals].every((v) => v.trim() === "") && form.levels.every((l) => l.min.trim() === "" && l.max.trim() === "")
}

export function validateTemplateForm(form: TemplateForm): { ok: boolean; errors: TemplateErrors } {
  const errors: TemplateErrors = { level: {} }
  if (isLevelsOnly(form)) {
    const name = form.name.trim()
    if (!name) errors.name = "Escribe un nombre."
    else if (name.length > NAME_MAX) errors.name = `Máximo ${NAME_MAX} caracteres.`
    if (form.levels.length < 2) errors.levels = "Agrega al menos dos niveles, o define también el rango."
    if (form.levels.length > MAX_LEVELS) errors.levels = `Máximo ${MAX_LEVELS} niveles.`
    const seen = new Set<string>()
    for (const level of form.levels) {
      const lname = level.name.trim()
      const key = lname.toLowerCase()
      if (!lname) errors.level[level.key] = "Escribe el nombre del nivel."
      else if (lname.length > LEVEL_NAME_MAX) errors.level[level.key] = `Máximo ${LEVEL_NAME_MAX} caracteres.`
      else if (level.shortCode.trim().length > SHORT_CODE_MAX) errors.level[level.key] = `El código admite hasta ${SHORT_CODE_MAX} caracteres.`
      else if (seen.has(key)) errors.level[level.key] = "Ya hay un nivel con ese nombre."
      seen.add(key)
    }
    return { ok: !errors.name && !errors.levels && Object.keys(errors.level).length === 0, errors }
  }
  const name = form.name.trim()
  if (!name) errors.name = "Escribe un nombre."
  else if (name.length > NAME_MAX) errors.name = `Máximo ${NAME_MAX} caracteres.`

  const decimals = form.decimals === "" ? Number.NaN : Number(form.decimals)
  if (!DECIMAL_CHOICES.includes(decimals)) errors.decimals = "Elige cuántos decimales usa."

  const min = parseScore(form.min)
  const max = parseScore(form.max)
  const passing = parseScore(form.passing)
  if (Number.isNaN(min)) errors.min = "Escribe el mínimo."
  if (Number.isNaN(max)) errors.max = "Escribe el máximo."
  if (!errors.min && !errors.max && min >= max) errors.max = "El máximo debe ser mayor que el mínimo."
  if (Number.isNaN(passing)) errors.passing = "Escribe la nota para aprobar."
  else if (!errors.min && !errors.max && (passing < min || passing > max)) errors.passing = "Debe estar dentro de la escala."

  if (form.levels.length > MAX_LEVELS) errors.levels = `Máximo ${MAX_LEVELS} niveles.`

  const scaleOk = !errors.min && !errors.max && !errors.decimals
  const parsed: { key: string; min: number; max: number }[] = []
  for (const level of form.levels) {
    const lname = level.name.trim()
    const lmin = parseScore(level.min)
    const lmax = parseScore(level.max)
    if (!lname) errors.level[level.key] = "Escribe el nombre del nivel."
    else if (lname.length > LEVEL_NAME_MAX) errors.level[level.key] = `Máximo ${LEVEL_NAME_MAX} caracteres.`
    else if (level.shortCode.trim().length > SHORT_CODE_MAX) errors.level[level.key] = `El código admite hasta ${SHORT_CODE_MAX} caracteres.`
    else if (Number.isNaN(lmin) || Number.isNaN(lmax)) errors.level[level.key] = "Escribe el rango."
    else if (lmin > lmax) errors.level[level.key] = "El mínimo no puede superar al máximo."
    else if (scaleOk && (lmin < min || lmax > max)) errors.level[level.key] = "El rango queda fuera de la escala."
    else parsed.push({ key: level.key, min: lmin, max: lmax })
  }

  const names = form.levels.map((l) => l.name.trim().toLowerCase()).filter(Boolean)
  form.levels.forEach((l) => {
    const n = l.name.trim().toLowerCase()
    if (n && names.filter((x) => x === n).length > 1 && !errors.level[l.key]) errors.level[l.key] = "Ya hay un nivel con ese nombre."
  })

  if (scaleOk && !errors.levels && parsed.length === form.levels.length && parsed.length > 0) {
    const sorted = [...parsed].sort((a, b) => a.min - b.min)
    if (units(sorted[0]!.min, decimals) !== units(min, decimals)) errors.levels = `Los niveles deben empezar en ${formatScore(min, decimals)}.`
    for (let i = 1; i < sorted.length && !errors.levels; i++) {
      const prev = units(sorted[i - 1]!.max, decimals)
      const current = units(sorted[i]!.min, decimals)
      if (current <= prev) errors.levels = "Hay niveles con rangos que se cruzan."
      else if (current > prev + 1) errors.levels = "Hay huecos entre los rangos de los niveles."
    }
    if (!errors.levels && units(sorted[sorted.length - 1]!.max, decimals) !== units(max, decimals)) errors.levels = `Los niveles deben terminar en ${formatScore(max, decimals)}.`
  }

  const ok = !errors.name && !errors.min && !errors.max && !errors.passing && !errors.decimals && !errors.levels && Object.keys(errors.level).length === 0
  return { ok, errors }
}

/** Cuerpo para crear o editar. Un nivel aprueba si empieza en la nota para aprobar o por encima. */
export function toRequest(form: TemplateForm) {
  if (isLevelsOnly(form)) {
    return {
      name: form.name.trim(),
      description: form.description.trim() || null,
      isDefault: form.isDefault,
      minGrade: null,
      maxGrade: null,
      passingGrade: null,
      decimalPlaces: null,
      scaleType: form.scaleType,
      performanceLevels: form.levels.map((l, i) => ({
        name: l.name.trim(),
        shortCode: l.shortCode.trim() || null,
        minScore: null,
        maxScore: null,
        isPassing: i > 0,
        colorHex: l.colorHex,
        order: i + 1,
      })),
    }
  }
  const passing = parseScore(form.passing)
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    isDefault: form.isDefault,
    minGrade: parseScore(form.min),
    maxGrade: parseScore(form.max),
    passingGrade: passing,
    decimalPlaces: Number(form.decimals),
    scaleType: form.scaleType,
    performanceLevels: form.levels.map((l) => {
      const lmin = parseScore(l.min)
      return {
        name: l.name.trim(),
        shortCode: l.shortCode.trim() || null,
        minScore: lmin,
        maxScore: parseScore(l.max),
        isPassing: lmin >= passing,
        colorHex: l.colorHex,
      }
    }),
  }
}
