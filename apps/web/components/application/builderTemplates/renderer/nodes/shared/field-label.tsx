// nodes/shared/field-label.tsx
interface FieldLabelProps {
    label: string
    obligatorio?: boolean
    compact?: boolean
}

export default function FieldLabel({ label, obligatorio, compact = false }: FieldLabelProps) {
    return (
        <label
            title={label || undefined}
            className={`font-medium block truncate select-none ${
                compact
                    ? "text-[10px] leading-3 text-slate-600 mb-0.5"
                    : "text-xs leading-4 text-foreground/80"
            }`}
        >
            {label || <span className="text-muted-foreground/40 italic">Campo sin etiqueta</span>}
            {obligatorio && <span className="text-destructive ml-0.5">*</span>}
        </label>
    )
}