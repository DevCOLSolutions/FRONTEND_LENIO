import { Info } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { formatScore, levelWeights } from "@/lib/ai/grading-card"
import { hasFixedRange, scaleKindLabel, usageLabel } from "@/lib/grading-template"
import type { GradingTemplateDto } from "@/types/gradebook"

/** Nombre, rango, nota para aprobar, uso y barra de niveles de una escala de valoración guardada. */
export function ScaleSummary({ template }: { template: GradingTemplateDto }) {
    const fixed = hasFixedRange(template)
    const decimals = template.decimalPlaces ?? 1
    const levels = template.performanceLevels ?? []
    const weights = levelWeights(
        levels.map((l) => ({ min: l.minScore ?? 0, max: l.maxScore ?? 0 })),
        decimals
    )
    return (
        <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium text-foreground">{template.name}</p>
                {template.description && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button" aria-label={`Sobre ${template.name}`} className="text-muted-foreground transition-colors hover:text-foreground">
                                <Info className="size-3.5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">{template.description}</TooltipContent>
                    </Tooltip>
                )}
                {template.isDefault && <Badge variant="secondary">Predeterminada</Badge>}
            </div>
            <p className="text-xs text-muted-foreground">
                {scaleKindLabel(template.scaleType ?? template.gradingScaleType)} ·{" "}
                {fixed
                    ? `${formatScore(template.minGrade ?? 0, decimals)} a ${formatScore(template.maxGrade ?? 0, decimals)} · aprueba con ${formatScore(template.passingGrade ?? 0, decimals)}`
                    : "Solo niveles: el rango lo define cada clase"}
                {template.usedByClassesCount !== undefined && ` · ${usageLabel(template.usedByClassesCount)}`}
            </p>
            {levels.length > 0 && (
                <div className="flex h-1.5 max-w-xs gap-0.5 overflow-hidden rounded-full" role="img" aria-label={levels.map((l) => l.name).join(", ")}>
                    {levels.map((level, i) => (
                        <span key={`${level.name}-${i}`} className="h-full" style={{ flexGrow: weights[i], flexBasis: 0, backgroundColor: level.colorHex }} />
                    ))}
                </div>
            )}
        </div>
    )
}
