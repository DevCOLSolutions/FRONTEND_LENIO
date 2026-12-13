import type { SVGProps } from "react"

interface FolderIconProps extends Omit<SVGProps<SVGSVGElement>, "color"> {
    /** Color de la carpeta (hex, rgb o variable CSS). Si no se indica, usa un gris suave. */
    color?: string
    size?: number
}

/** Carpeta de dos tonos: el color se aplica a todo el ícono y se puede cambiar libremente. */
export function FolderIcon({ color = "var(--muted-foreground)", size = 24, style, ...props }: FolderIconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{ color, ...style }}
            {...props}
        >
            {/* Parte trasera con la pestaña */}
            <path
                d="M2.5 6.5A2.5 2.5 0 0 1 5 4h3.6c.6 0 1.2.25 1.62.68l1.1 1.1c.28.28.66.44 1.06.44H19A2.5 2.5 0 0 1 21.5 8.7v8.8A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5V6.5Z"
                fill="currentColor"
                opacity="0.55"
            />
            {/* Frente */}
            <path
                d="M2.5 10.2A2.2 2.2 0 0 1 4.7 8h14.6a2.2 2.2 0 0 1 2.2 2.2v7.3A2.5 2.5 0 0 1 19 20H5a2.5 2.5 0 0 1-2.5-2.5v-7.3Z"
                fill="currentColor"
            />
            {/* Brillo sutil en el borde superior del frente */}
            <path d="M4.7 8.6h14.6" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
    )
}
