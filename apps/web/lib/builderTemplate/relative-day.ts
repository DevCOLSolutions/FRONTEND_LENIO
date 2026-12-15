/** "hoy", "ayer", "hace 3 días"… a partir de una fecha ISO; si no es una fecha se deja tal cual. */
export function relativeDay(value: string, now: Date) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value.toLowerCase()
  const then = new Date(`${value.slice(0, 10)}T12:00:00`)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const days = Math.round((today.getTime() - then.getTime()) / 86_400_000)
  if (days <= 0) return "hoy"
  if (days === 1) return "ayer"
  if (days < 7) return `hace ${days} días`
  if (days < 30) return `hace ${Math.floor(days / 7)} ${Math.floor(days / 7) === 1 ? "semana" : "semanas"}`
  if (days < 365) return `hace ${Math.floor(days / 30)} ${Math.floor(days / 30) === 1 ? "mes" : "meses"}`
  return `hace ${Math.floor(days / 365)} ${Math.floor(days / 365) === 1 ? "año" : "años"}`
}
