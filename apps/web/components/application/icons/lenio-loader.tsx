"use client"

import { useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { cn } from "@workspace/ui/lib/utils"
import type { LoaderArea } from "@/lib/loader-messages"
import { AssemblingLogo, type AssemblingPiece } from "./assembling-logo"
import { LoaderMessage } from "./loader-message"
import { LENIO_LAB_LOADER_PIECES, LENIO_LAB_VIEWBOX } from "./lenio-lab-loader"

/** Las piezas del logo de Lenio (naranja, amarillo, azul oscuro y turquesa), con sus mismas formas y posiciones. */
const PIECES: AssemblingPiece[] = [
    {
        id: "orange",
        from: { x: -900, y: 700, rotation: -25 },
        children: (
            <g transform="matrix(1,0,0,1,16.01034,-24.049866)">
                <g transform="matrix(2.224418,0,0,1.43842,-794.635699,164.657697)">
                    <path d="M1129.751,1024.902L1129.751,1259.855C1129.751,1264.28 1128.614,1268.524 1126.591,1271.653C1124.567,1274.782 1121.823,1276.54 1118.962,1276.54L773.263,1276.54L773.263,1024.902L1129.751,1024.902Z" fill="rgb(255,154,49)" />
                </g>
            </g>
        ),
    },
    {
        id: "yellow",
        from: { x: 900, y: 700, rotation: 28 },
        children: (
            <g transform="matrix(1,0,0,1,16.01034,-24.049866)">
                <g transform="matrix(1,0,0,1,-0,126.99836)">
                    <g transform="matrix(2.129989,0,0,2.129989,-708.444677,-618.089821)">
                        <path d="M1127.758,965.933C1134.172,965.933 1139.371,971.132 1139.371,977.545C1139.371,987.417 1139.371,1000 1139.371,1000L767.079,1000L767.079,965.933L1127.758,965.933Z" fill="rgb(255,201,3)" />
                    </g>
                    <g transform="matrix(2.072218,0,0,1.825704,-664.130425,-319.911874)">
                        <path d="M1071.098,965.933L767.079,965.933L767.079,917.273C767.079,910.028 772.244,904.148 778.627,904.127C820.894,903.986 966.024,903.5 991.319,903.416C993.772,903.407 996.164,904.284 998.15,905.918C1012.339,917.591 1071.098,965.933 1071.098,965.933Z" fill="rgb(255,201,3)" />
                    </g>
                </g>
            </g>
        ),
    },
    {
        id: "navy",
        from: { x: -900, y: -900, rotation: -30 },
        children: (
            <g transform="matrix(2.129989,0,0,4.87334,-623.317052,-3414.041752)">
                <path d="M697.334,719.07C702.981,719.374 707.224,721.47 707.224,723.957L707.224,982.966L428.877,982.966L428.877,710.188C428.877,708.777 430.262,707.434 432.68,706.499C435.099,705.564 438.318,705.128 441.522,705.3C488.848,707.848 654.972,716.789 697.334,719.07Z" fill="rgb(22,43,55)" />
            </g>
        ),
    },
    {
        id: "teal",
        from: { x: 900, y: -700, rotation: 24 },
        children: (
            <g transform="matrix(2.129989,0,0,1.955842,-623.317052,54.282289)">
                <path d="M707.224,704.62L707.224,982.966L440.145,982.966C433.922,982.966 428.877,977.473 428.877,970.695C428.877,916.906 428.877,704.62 428.877,704.62L707.224,704.62Z" fill="rgb(17,77,91)" />
            </g>
        ),
    },
]

interface LenioLoaderProps {
    /** Área de la app que carga: de ahí salen las frases de Lenio bajo el logo. Por defecto, las generales. */
    area?: LoaderArea
    /** Texto propio bajo el logo, en lugar de las frases del área. */
    label?: React.ReactNode
    /** Velocidad del logo: 1 es la normal, menos de 1 la hace más lenta. */
    speed?: number
    className?: string
    /** Tamaño del logo en píxeles. */
    size?: number
    /** Alto mínimo cuando va dentro del flujo (`inline`). */
    minHeight?: string
    /**
     * Por defecto el logo se centra en todo el área de contenido de la clase (igual en todas las pestañas).
     * Con `inline` se queda dentro de su bloque, para cargas parciales como las secciones de Configuración.
     */
    inline?: boolean
    /** Con \`cover\` tapa el contenido actual con el fondo del área (sin velo transparente), para avisar de inmediato que se está cambiando de pantalla. */
    cover?: boolean
    /** Con `cover`, tapa solo el área de contenido más interna (por ejemplo, lo de debajo de las pestañas de una clase) y no toda la pantalla. */
    contained?: boolean
}

const findRootHost = () => document.querySelector<HTMLElement>('[data-slot="app-shell-content"]')
const noopSubscribe = () => () => {}
// Si hay áreas anidadas (la de la clase dentro de la del espacio) se usa la más interna.
const findHost = () => Array.from(document.querySelectorAll<HTMLElement>("[data-loader-host]")).at(-1) ?? null

/**
 * Cargador con el logo de Lenio: sus piezas llegan girando y encajan hasta formarlo completo.
 * Se dibuja centrado sobre el área de contenido de la clase (la marcada con `data-loader-host`), así queda en el mismo punto en todas las pestañas
 * sin importar cuántos contenedores tenga por encima.
 */
export function LenioLoader({ area = "general", label, className, size = 64, minHeight = "12rem", inline = false, cover = false, contained = false, speed = 1 }: LenioLoaderProps) {
    const host = useSyncExternalStore(noopSubscribe, cover && !contained ? findRootHost : findHost, () => null)
    const floating = !inline && host !== null
    // En Lenio Lab el cargador es el mismo, pero con el logo de Lab desde el primer momento.
    const isLab = area === "lab"

    const content = (
        <div
            role="status"
            aria-live="polite"
            style={floating ? undefined : { minHeight }}
            className={cn("flex w-full flex-col items-center justify-center gap-3", floating && "absolute inset-0 z-40 bg-background", cover && "animate-in fade-in duration-150", className)}
        >
            {isLab ? (
                <AssemblingLogo key="lab" viewBox={LENIO_LAB_VIEWBOX} width={size} height={size * (645 / 620)} pieces={LENIO_LAB_LOADER_PIECES} speed={speed} />
            ) : (
                <AssemblingLogo key="lenio" viewBox="0 0 2000 2000" width={size} height={size} pieces={PIECES} speed={speed} />
            )}
            <p className="text-sm text-muted-foreground">{label ?? <LoaderMessage area={area} rotate={!inline} />}</p>
        </div>
    )

    return floating ? createPortal(content, host) : content
}
