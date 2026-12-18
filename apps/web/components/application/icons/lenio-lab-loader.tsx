"use client"

import { useEffect, useState } from "react"
import { cn } from "@workspace/ui/lib/utils"
import type { LoaderArea } from "@/lib/loader-messages"
import { AssemblingLogo, type AssemblingPiece } from "./assembling-logo"
import { LoaderMessage } from "./loader-message"
import { LENIO_LAB_PIECES, LENIO_LAB_VIEWBOX } from "./lenio-lab-icon"

/** De dónde llega cada pieza del logo de Lenio Lab, para que se armen desde las esquinas. */
const START: Record<string, AssemblingPiece["from"]> = {
    navy: { x: -300, y: -240, rotation: -28 },
    mint: { x: 300, y: -220, rotation: 24 },
    green: { x: -300, y: 260, rotation: 22 },
    yellow: { x: 300, y: 300, rotation: -32 },
}

const PIECES: AssemblingPiece[] = LENIO_LAB_PIECES.map((piece) => ({
    id: piece.id,
    from: START[piece.id] ?? { x: 0, y: 0, rotation: 0 },
    children: "rect" in piece ? <rect {...piece.rect} fill={piece.fill} /> : <path d={piece.d} fill={piece.fill} />,
}))

interface LenioLabLoaderProps {
    /** Área de la app que carga: de ahí salen las frases de Lenio bajo el logo. */
    area?: LoaderArea
    /** Texto propio bajo el logo, en lugar de las frases del área. */
    label?: string
    className?: string
    /** Tamaño del logo en píxeles. */
    size?: number
    /** Alto mínimo del área; por defecto ocupa buena parte de la pantalla para que el logo quede centrado. */
    minHeight?: string
}

/** Cargador de Lenio Lab: las cuatro piezas del logo llegan girando y encajan hasta formarlo completo. */
export function LenioLabLoader({ area = "lab", label, className, size = 96, minHeight = "60dvh" }: LenioLabLoaderProps) {
    return (
        <div role="status" aria-live="polite" style={{ minHeight }} className={cn("flex flex-col items-center justify-center gap-4", className)}>
            <AssemblingLogo viewBox={LENIO_LAB_VIEWBOX} width={size} height={size * (645 / 620)} pieces={PIECES} />
            <p className="text-sm text-muted-foreground">{label ?? <LoaderMessage area={area} />}</p>
        </div>
    )
}

/**
 * Mantiene el cargador a la vista un tiempo mínimo aunque los datos lleguen al instante,
 * para que la animación alcance a armar el logo. El reloj corre al montar el componente.
 */
export function useMinimumLoader(isLoading: boolean, minMs = 1100) {
    const [elapsed, setElapsed] = useState(false)
    useEffect(() => {
        const timer = setTimeout(() => setElapsed(true), minMs)
        return () => clearTimeout(timer)
    }, [minMs])
    return isLoading || !elapsed
}
