"use client"

import { useEffect, useState } from "react"
import type { AssemblingPiece } from "./assembling-logo"
import { LENIO_LAB_PIECES } from "./lenio-lab-icon"

export { LENIO_LAB_VIEWBOX } from "./lenio-lab-icon"

/** De dónde llega cada pieza del logo de Lenio Lab, para que se armen desde las esquinas. */
const START: Record<string, AssemblingPiece["from"]> = {
    navy: { x: -300, y: -240, rotation: -28 },
    mint: { x: 300, y: -220, rotation: 24 },
    green: { x: -300, y: 260, rotation: 22 },
    yellow: { x: 300, y: 300, rotation: -32 },
}

/** Piezas del logo de Lenio Lab para el cargador: lo usa `LenioLoader` cuando el área es `lab`. */
export const LENIO_LAB_LOADER_PIECES: AssemblingPiece[] = LENIO_LAB_PIECES.map((piece) => ({
    id: piece.id,
    from: START[piece.id] ?? { x: 0, y: 0, rotation: 0 },
    children: "rect" in piece ? <rect {...piece.rect} fill={piece.fill} /> : <path d={piece.d} fill={piece.fill} />,
}))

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
