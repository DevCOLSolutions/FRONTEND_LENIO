/** Clases de color por periodo (según su posición en la clase), con tokens semánticos del tema. */
export interface PeriodColor {
    /** Barra o punto sólido. */
    solid: string
    /** Fondo suave para celdas y fichas. */
    tint: string
    /** Fondo suave un poco más marcado (días con clase). */
    tintStrong: string
    border: string
    text: string
}

const PALETTE: PeriodColor[] = [
    { solid: "bg-chart-1", tint: "bg-chart-1/10", tintStrong: "bg-chart-1/20", border: "border-chart-1/40", text: "text-chart-1" },
    { solid: "bg-chart-2", tint: "bg-chart-2/10", tintStrong: "bg-chart-2/20", border: "border-chart-2/50", text: "text-chart-2" },
    { solid: "bg-info", tint: "bg-info/10", tintStrong: "bg-info/20", border: "border-info/40", text: "text-info" },
    { solid: "bg-chart-3", tint: "bg-chart-3/15", tintStrong: "bg-chart-3/30", border: "border-chart-3/60", text: "text-chart-3" },
    { solid: "bg-chart-4", tint: "bg-chart-4/10", tintStrong: "bg-chart-4/20", border: "border-chart-4/40", text: "text-chart-4" },
]

/** Color de un periodo a partir de su posición (0 = primero). Se repite si hay más periodos que colores. */
export function periodColor(index: number): PeriodColor {
    return PALETTE[((index % PALETTE.length) + PALETTE.length) % PALETTE.length] as PeriodColor
}

/** Color neutro para días fuera de cualquier periodo. */
export const NO_PERIOD_COLOR: PeriodColor = {
    solid: "bg-border",
    tint: "bg-muted/30",
    tintStrong: "bg-muted/50",
    border: "border-border",
    text: "text-muted-foreground",
}
