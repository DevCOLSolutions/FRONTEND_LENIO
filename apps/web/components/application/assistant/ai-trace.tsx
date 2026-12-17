"use client"

import { Check, Search, X } from "lucide-react"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@workspace/ui/components/trace"
import { Spinner } from "@workspace/ui/components/spinner"
import { formatStepDuration } from "@/lib/ai/questionnaire"
import type { AiToolStep } from "@/types/ai"

function StepLine({ step }: { step: AiToolStep }) {
  const duration = formatStepDuration(step.durationMs)
  const status = step.status === "running" ? "running" : step.status === "error" ? "error" : undefined
  return (
    <TraceLine status={status}>
      <TraceIcon>{step.status === "running" ? <Spinner /> : step.status === "error" ? <X /> : <Check />}</TraceIcon>
      <TraceTitle>{step.summary}</TraceTitle>
      {duration && <TraceDescription>{duration}</TraceDescription>}
    </TraceLine>
  )
}

/** Lo que IA de Lenio hace antes de responder: buscar, revisar, consultar. Cada paso se puede abrir para ver lo que encontró. */
export function AiTrace({ steps }: { steps: AiToolStep[] }) {
  if (steps.length === 0) return null
  return (
    <Trace aria-label="Lo que hicimos para responderte">
      {steps.map((step, i) =>
        step.resultSummary ? (
          <TraceCollapsible key={`${step.name}-${i}`}>
            <TraceCollapsibleTrigger>
              <StepLine step={step} />
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <span className="inline-flex items-center gap-1.5">
                <Search className="size-3.5 shrink-0" aria-hidden />
                {step.resultSummary}
              </span>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        ) : (
          <div key={`${step.name}-${i}`}>
            <StepLine step={step} />
          </div>
        )
      )}
    </Trace>
  )
}
