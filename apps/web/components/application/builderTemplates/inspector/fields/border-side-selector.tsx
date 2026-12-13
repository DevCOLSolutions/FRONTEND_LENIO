// inspector/fields/border-side-selector.tsx
import { TemplateNodeBorder } from "@/types/builderTemplate/node/template-style"
import { Button } from "@workspace/ui/components/button"

type Lado = "borderTop" | "borderRight" | "borderBottom" | "borderLeft"

interface BorderSideSelectorProps {
    bordes: Partial<Record<Lado, TemplateNodeBorder>>
    width: number
    color: string
    onToggle: (lado: Lado, activo: boolean) => void
}

function BorderSideIcon({ lado }: { lado: Lado }) {
    return (
        <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            aria-hidden="true"
        >
            <rect
                x="2.5"
                y="2.5"
                width="11"
                height="11"
                rx="1"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="2 2"
                strokeOpacity="0.4"
            />
            {lado === "borderTop" && (
                <line x1="2" y1="2.5" x2="14" y2="2.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            )}
            {lado === "borderRight" && (
                <line x1="13.5" y1="2" x2="13.5" y2="14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            )}
            {lado === "borderBottom" && (
                <line x1="2" y1="13.5" x2="14" y2="13.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            )}
            {lado === "borderLeft" && (
                <line x1="2.5" y1="2" x2="2.5" y2="14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            )}
        </svg>
    )
}

const OPCIONES: { lado: Lado; label: string }[] = [
    { lado: "borderTop", label: "Borde superior" },
    { lado: "borderRight", label: "Borde derecho" },
    { lado: "borderBottom", label: "Borde inferior" },
    { lado: "borderLeft", label: "Borde izquierdo" },
]

export default function BorderSideSelector({ bordes, onToggle }: BorderSideSelectorProps) {
    const activo = (lado: Lado) => Boolean(bordes[lado]?.width)

    return (
        <div className="flex gap-1">
            {OPCIONES.map(({ lado, label }) => (
                <Button
                    type="button"
                    size="icon"
                    key={lado}
                    aria-label={label}
                    title={label}
                    variant={activo(lado) ? "secondary" : "ghost"}
                    onClick={() => onToggle(lado, !activo(lado))}
                >
                    <BorderSideIcon lado={lado} />
                </Button>
            ))}
        </div>
    )
}
