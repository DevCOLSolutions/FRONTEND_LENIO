import { fontSizeCss } from "@/lib/builderTemplate/block-defaults"
// nodes/shared/field-label.tsx
interface FieldLabelProps {
    label: string
    obligatorio?: boolean
    compact?: boolean
    /** Tamaño del texto del bloque, en pt. */
    fontSize?: number
}

export default function FieldLabel({ label, obligatorio, compact = false, fontSize }: FieldLabelProps) {
    return (
        <label
            title={label || undefined}
            style={fontSize ? { fontSize: fontSizeCss(fontSize) } : undefined}
            className={`font-medium block truncate select-none ${
                compact
                    ? "leading-tight text-slate-600 mb-0.5"
                    : "leading-snug text-foreground/80"
            }`}
        >
            {label || <span className="text-muted-foreground/40 italic">Campo sin etiqueta</span>}
            {obligatorio && <span className="text-destructive ml-0.5">*</span>}
        </label>
    )
}