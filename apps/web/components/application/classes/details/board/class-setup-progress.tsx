"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { cn } from "@workspace/ui/lib/utils"
import { nextSetupStep, setupMessage, type SetupStep, type SetupStepId } from "@/lib/class-setup-progress"

/** Imagen de cada paso (public/iconos-lenio). */
const STEP_IMAGE: Record<SetupStepId, string> = {
    periods: "calendario",
    scale: "configsclase/escalaValoracion",
    students: "configsclase/estudiantes",
    planilla: "configsclase/planilla",
    schedule: "configsclase/horario",
    descriptors: "planeador",
    resources: "subirArchivo",
    tasks: "tarea",
}

export function stepHref(basePath: string, step: SetupStep) {
    return step.section ? `${basePath}${step.path}?seccion=${step.section}` : `${basePath}${step.path}`
}

function StepTile({ step, href }: { step: SetupStep; href: string }) {
    return (
        <li>
            <Link
                href={href}
                className={cn(
                    "group relative flex h-full flex-col items-center gap-3 rounded-lg border p-4 text-center outline-none transition-all",
                    "hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring",
                    step.done ? "border-primary/30 bg-primary/5" : "border-border bg-card hover:border-primary/50"
                )}
            >
                <Checkbox checked={step.done} tabIndex={-1} aria-hidden className="pointer-events-none absolute top-3 left-3 size-5 rounded-full" />
                {!step.done && step.essential && (
                    <Badge variant="secondary" className="absolute top-3 right-3">
                        Esencial
                    </Badge>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={`/iconos-lenio/${STEP_IMAGE[step.id]}.png`}
                    alt=""
                    className={cn("mt-4 h-28 w-40 object-contain transition-transform group-hover:scale-105", !step.done && "opacity-90 saturate-75 group-hover:saturate-100")}
                />
                <span className="space-y-0.5">
                    <span className="block text-sm font-medium text-foreground">{step.title}</span>
                    <span className="block text-sm text-muted-foreground">{step.loading ? "Revisando…" : step.text}</span>
                </span>
                {!step.done && !step.loading && (
                    <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
                        {step.cta}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                )}
            </Link>
        </li>
    )
}

/** Tarjeta de arriba del tablero: qué tiene configurado la clase y qué le falta, con un enlace a cada pendiente. */
export function ClassSetupProgress({ steps, basePath }: { steps: SetupStep[]; basePath: string }) {
    const done = steps.filter((s) => s.done).length
    const complete = done === steps.length
    const pct = Math.round((done / steps.length) * 100)
    const next = nextSetupStep(steps)
    // Abierta mientras falte algo; si todo está listo arranca plegada
    const [openState, setOpen] = useState<boolean | null>(null)
    const open = openState ?? !complete

    return (
        <section className="overflow-hidden rounded-lg border border-border bg-card">
            <header className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/iconos-lenio/configsclase/configsclase.png" alt="" className="size-16 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-medium text-foreground">{complete ? "Tu clase está lista" : "Configura tu clase"}</h2>
                    <p className="text-sm text-muted-foreground">{setupMessage(done, steps.length)}</p>
                </div>
                <div className="flex w-full items-center gap-3 sm:w-72">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso de configuración de la clase">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm tabular-nums text-muted-foreground">
                        {done}/{steps.length}
                    </span>
                </div>
                {next && (
                    <Button asChild className="h-10 gap-2 text-sm">
                        <Link href={stepHref(basePath, next)}>
                            {next.cta}: {next.title.toLowerCase()}
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                )}
                <Button
                    type="button"
                    variant="ghost"
                    className="size-10 p-0 text-muted-foreground"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    aria-label="Mostrar u ocultar los pasos"
                >
                    <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
                </Button>
            </header>
            {open && (
                <ul className="grid gap-3 border-t border-border p-4 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((s) => (
                        <StepTile key={s.id} step={s} href={stepHref(basePath, s)} />
                    ))}
                </ul>
            )}
        </section>
    )
}
