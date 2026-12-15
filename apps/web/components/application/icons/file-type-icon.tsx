import type { ReactNode, SVGProps } from "react"
import type { FileKind } from "@/lib/repository/file-kind"
import { lenioPalette } from "@/lib/palette"

const hex = (id: string, fallback: string) => lenioPalette.find((c) => c.id === id)?.hex ?? fallback

/** Color propio de cada tipo, tomado de la paleta de Lenio. */
const COLORS: Record<FileKind, string> = {
    pdf: hex("rose", "#E06C84"),
    word: hex("slate", "#2E648E"),
    excel: hex("sage", "#3E8B76"),
    powerpoint: hex("clay", "#E67A4B"),
    image: hex("lavender", "#8A74E6"),
    generic: "var(--muted-foreground)",
    "lenio-document": hex("forest", "#1F5E4D"),
    "lenio-note": hex("amber", "#FFB000"),
    "lenio-format": hex("navy", "#163A59"),
}

const WHITE = "#fff"

function Label({ text }: { text: string }) {
    return (
        <text x="12" y="17.2" textAnchor="middle" fontSize="5.6" fontWeight="700" fontFamily="system-ui, sans-serif" fill={WHITE} letterSpacing="0.2">
            {text}
        </text>
    )
}

/** Marca de Lenio: una hojita, siempre en la esquina inferior derecha de lo creado aquí. */
function LenioMark({ ink }: { ink: string }) {
    return (
        <g transform="translate(12.4 14.2)">
            <circle cx="3" cy="3" r="3.2" fill={WHITE} />
            <path d="M1.4 4.4c0-2 1.3-3.2 3.4-3.3-.1 2-1.3 3.3-3.4 3.3Z" fill={ink} />
            <path d="M1.4 4.4 3 2.8" stroke={ink} strokeWidth="0.5" strokeLinecap="round" />
        </g>
    )
}

const GLYPHS: Record<FileKind, ReactNode> = {
    pdf: <Label text="PDF" />,
    word: <Label text="W" />,
    excel: <Label text="X" />,
    powerpoint: <Label text="P" />,
    image: (
        <>
            <circle cx="9.4" cy="11.6" r="1.3" fill={WHITE} />
            <path d="M6.6 18.4 10.4 13.8l2.4 2.6 1.6-1.8 2.2 3.8Z" fill={WHITE} />
        </>
    ),
    generic: <path d="M8 12h8M8 15h8M8 18h5" stroke={WHITE} strokeWidth="1.2" strokeLinecap="round" />,
    // Documento: líneas de texto.
    "lenio-document": (
        <>
            <path d="M8 11h8M8 13.8h5" stroke={WHITE} strokeWidth="1.2" strokeLinecap="round" />
            <LenioMark ink={COLORS["lenio-document"]} />
        </>
    ),
    // Nota: un renglón y un garabato.
    "lenio-note": (
        <>
            <path d="M8 11h7" stroke="#1A1A1A" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M8 14.2c1-1 1.6 1 2.6 0s1.6 1 2.6 0" stroke="#1A1A1A" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <LenioMark ink="#B07A00" />
        </>
    ),
    // Formato: bloques de una plantilla.
    "lenio-format": (
        <>
            <rect x="8" y="10.4" width="8" height="2" rx="0.6" fill={WHITE} />
            <rect x="8" y="13.4" width="3.4" height="3" rx="0.6" fill={WHITE} opacity="0.85" />
            <LenioMark ink={COLORS["lenio-format"]} />
        </>
    ),
}

interface FileTypeIconProps extends Omit<SVGProps<SVGSVGElement>, "color"> {
    kind: FileKind
    size?: number
}

/** Hoja con la esquina doblada, de dos tonos como la carpeta: cada tipo con su color y su marca. */
export function FileTypeIcon({ kind, size = 24, style, ...props }: FileTypeIconProps) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ color: COLORS[kind], ...style }} {...props}>
            {/* Hoja */}
            <path d="M6.5 2.5H14L19.5 8v11.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" fill="currentColor" />
            {/* Esquina doblada */}
            <path d="M14 2.5V6a2 2 0 0 0 2 2h3.5Z" fill={WHITE} fillOpacity="0.4" />
            {/* Brillo sutil del borde, como en la carpeta */}
            <path d="M7 3.1h6.6" stroke={WHITE} strokeOpacity="0.35" strokeWidth="0.8" strokeLinecap="round" />
            {GLYPHS[kind]}
        </svg>
    )
}
