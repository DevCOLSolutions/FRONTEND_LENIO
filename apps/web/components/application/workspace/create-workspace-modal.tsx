"use client"

import { useState } from "react"
import { Building2, Check, CheckCircle2, MapPin, Palette, User, UsersRound, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { WizardFooter } from "@/components/application/modals/new-class/wizard-footer"
import { WizardMobileProgress, WizardSidebar, type WizardStepInfo } from "@/components/application/modals/new-class/wizard-sidebar"
import { apiClient } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { ProtectAccountGate, useProtectionGate } from "@/components/application/account/protect-account-gate"
import { useCreateWorkspace, useEnterWorkspace, parseWorkspaceError } from "@/hooks/workspace/use-create-workspace"
import type { Workspace } from "@/types/workspace"
import {
    INITIAL_WORKSPACE_WIZARD_STATE,
    WORKSPACE_WIZARD_STEPS,
    buildWorkspacePayload,
    firstInvalidStep,
    suggestedSlug,
    timezoneForCountry,
    validateWizardStep,
    type WorkspaceWizardKind,
    type WorkspaceWizardState,
    type WorkspaceWizardStepId,
} from "@/lib/workspace-wizard"
import {
    StepIdentity,
    StepInstitution,
    StepLocation,
    StepMembers,
    StepPersonalData,
    StepReview,
    StepSuccess,
    type SpaceCreatedSummary,
} from "./create-space/space-steps"

export interface CreateWorkspaceModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialType?: WorkspaceWizardKind | null
}

const STEP_ICONS: Record<WorkspaceWizardStepId, WizardStepInfo["icon"]> = {
    data: User,
    institution: Building2,
    location: MapPin,
    identity: Palette,
    members: UsersRound,
    review: CheckCircle2,
}

const COPY: Record<WorkspaceWizardKind, { title: string; description: string; dialogTitle: string }> = {
    Personal: {
        title: "Creemos tu espacio personal",
        description: "Ponle nombre, color e ícono para reconocerlo en un vistazo.",
        dialogTitle: "Crear espacio personal",
    },
    Institutional: {
        title: "Creemos tu espacio institucional",
        description: "Cuéntanos de tu institución y dale identidad a su espacio.",
        dialogTitle: "Crear espacio institucional",
    },
}

/** Asistente para crear un espacio de trabajo. El tipo (personal o institucional) se elige antes, en «Nuevo espacio». */
export function CreateWorkspaceModal({ open, onOpenChange, initialType }: CreateWorkspaceModalProps) {
    const kind: WorkspaceWizardKind = initialType ?? "Institutional"
    const copy = COPY[kind]
    // Con el espacio ya creado, la única salida es «Entrar a mi espacio de trabajo»: así no queda uno activo a medias.
    const [locked, setLocked] = useState(false)
    const protection = useProtectionGate(open && kind === "Institutional")

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next && locked) return
                onOpenChange(next)
            }}
        >
            <DialogContent
                showGlow
                showCloseButton={false}
                onInteractOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => locked && e.preventDefault()}
                className="flex h-[min(46rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-5xl"
            >
                <DialogTitle className="sr-only">{copy.dialogTitle}</DialogTitle>
                {/* El contenido solo existe mientras el diálogo está abierto: cada vez que se abre, el asistente empieza de cero. */}
                {protection.required ? (
                    <div className="flex w-full items-center overflow-y-auto">
                        <ProtectAccountGate gate={protection} onLeave={() => onOpenChange(false)} leaveLabel="Cancelar" />
                    </div>
                ) : protection.checking ? null : (
                    <Wizard
                        key={kind}
                        kind={kind}
                        onClose={() => {
                            setLocked(false)
                            onOpenChange(false)
                        }}
                        onCreated={() => setLocked(true)}
                    />
                )}
            </DialogContent>
        </Dialog>
    )
}

function Wizard({ kind, onClose, onCreated }: { kind: WorkspaceWizardKind; onClose: () => void; onCreated: () => void }) {
    const createWs = useCreateWorkspace({ redirect: false })
    const enterWorkspace = useEnterWorkspace()
    const [created, setCreated] = useState<{
        workspace: Workspace
        summary: SpaceCreatedSummary
    } | null>(null)
    const [isEntering, setIsEntering] = useState(false)
    const steps = WORKSPACE_WIZARD_STEPS[kind]
    const stepInfos: WizardStepInfo[] = steps.map((s, i) => ({
        number: i + 1,
        title: s.title,
        icon: STEP_ICONS[s.id],
    }))

    const [state, setState] = useState<WorkspaceWizardState>(() => ({
        ...INITIAL_WORKSPACE_WIZARD_STATE,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || INITIAL_WORKSPACE_WIZARD_STATE.timezone,
    }))
    const [stepIndex, setStepIndex] = useState(0)
    const [maxVisited, setMaxVisited] = useState(0)
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [serverError, setServerError] = useState<{
        title: string
        message: string
    } | null>(null)

    const current = steps[stepIndex]!

    const update = (patch: Partial<WorkspaceWizardState>) => {
        setState((prev) => {
            const next = { ...prev, ...patch }
            if (!next.isSlugTouched && ("name" in patch || "institutionName" in patch)) next.slug = suggestedSlug(next)
            return next
        })
        setErrors((prev) => {
            const cleaned = { ...prev }
            for (const key of Object.keys(patch)) delete cleaned[key]
            return cleaned
        })
        setServerError(null)
    }

    const changeCountry = (code: string) =>
        update({
            country: code,
            timezone: timezoneForCountry(code) ?? state.timezone,
        })
    const changeSlug = (value: string) =>
        update({
            slug: value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
            isSlugTouched: true,
        })

    const goTo = (index: number) => {
        setStepIndex(index)
        setMaxVisited((prev) => Math.max(prev, index))
        setServerError(null)
    }

    const handleNext = () => {
        const found = validateWizardStep(kind, current.id, state)
        setErrors(found)
        if (Object.keys(found).length === 0) goTo(stepIndex + 1)
    }

    const handleBack = () => (stepIndex === 0 ? onClose() : goTo(stepIndex - 1))

    const handleJump = (id: WorkspaceWizardStepId) => goTo(steps.findIndex((s) => s.id === id))

    const handleCreate = async () => {
        const invalid = firstInvalidStep(kind, state)
        if (invalid) {
            setErrors(validateWizardStep(kind, invalid, state))
            goTo(steps.findIndex((s) => s.id === invalid))
            return
        }
        setServerError(null)
        try {
            const workspace = await createWs.mutateAsync(buildWorkspacePayload(kind, state))
            const id = workspace.publicId || workspace.nanoId
            // Las invitaciones salen ya con el espacio creado; si alguna falla, el espacio sigue ahí y se avisa cuál.
            const results = await Promise.allSettled(
                state.members.map((m) =>
                    apiClient.post(
                        "/workspaces/invitations",
                        { email: m.email, role: m.role },
                        { workspaceId: id, headers: { "X-Workspace-Id": id } }
                    )
                )
            )
            const failed = results.flatMap((result, i) =>
                result.status === "rejected"
                    ? [
                          {
                              email: state.members[i]!.email,
                              message: getApiErrorMessage(result.reason, "No se pudo enviar la invitación."),
                          },
                      ]
                    : []
            )
            setCreated({
                workspace,
                summary: {
                    name: workspace.name || state.name.trim(),
                    invited: state.members.length - failed.length,
                    failed,
                },
            })
            onCreated()
        } catch (err) {
            setServerError(parseWorkspaceError(err))
        }
    }

    const handleEnter = async () => {
        if (!created) return
        setIsEntering(true)
        await enterWorkspace(created.workspace)
        onClose()
    }

    const copy = COPY[kind]

    return (
        <>
            <WizardSidebar
                currentStep={created ? steps.length + 1 : stepIndex + 1}
                steps={stepInfos}
                title={copy.title}
                description={copy.description}
                maxAllowedStep={maxVisited + 1}
                onStepClick={created ? undefined : (n) => goTo(n - 1)}
            />

            <div className="relative flex min-w-0 flex-1 flex-col">
                {!created && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={onClose}
                        title="Cerrar (Esc)"
                        className="absolute top-3 right-3 z-10 text-muted-foreground"
                    >
                        <X className="size-4" />
                        <span className="sr-only">Cerrar</span>
                    </Button>
                )}
                {!created && <WizardMobileProgress currentStep={stepIndex + 1} steps={stepInfos} />}

                <main className="flex-1 overflow-x-hidden overflow-y-auto px-6 py-6 sm:px-8">
                    {created ? (
                        <div className="h-full animate-in duration-300 zoom-in-95 fade-in motion-reduce:animate-none">
                            <StepSuccess summary={created.summary} onEnter={handleEnter} isEntering={isEntering} />
                        </div>
                    ) : (
                        <div key={current.id} className="animate-in duration-300 fade-in slide-in-from-right-4 motion-reduce:animate-none">
                            {current.id === "data" && <StepPersonalData state={state} errors={errors} onChange={update} onCountry={changeCountry} />}
                            {current.id === "institution" && <StepInstitution state={state} errors={errors} onChange={update} />}
                            {current.id === "location" && (
                                <StepLocation state={state} errors={errors} onChange={update} onCountry={changeCountry} onSlug={changeSlug} />
                            )}
                            {current.id === "identity" && <StepIdentity state={state} onChange={update} />}
                            {current.id === "members" && <StepMembers kind={kind} state={state} onChange={update} />}
                            {current.id === "review" && <StepReview kind={kind} state={state} onJump={handleJump} />}
                        </div>
                    )}

                    {!created && serverError && (
                        <div role="alert" className="mx-auto mt-6 max-w-2xl rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                            <p className="text-sm font-medium text-destructive">{serverError.title}</p>
                            <p className="text-sm text-destructive/90">{serverError.message}</p>
                        </div>
                    )}
                </main>

                {!created && (
                    <WizardFooter
                        currentStep={stepIndex + 1}
                        totalSteps={steps.length}
                        onBack={handleBack}
                        onNext={handleNext}
                        onSubmit={handleCreate}
                        isSubmitting={createWs.isPending}
                        submitLabel="Crear espacio"
                        submittingLabel="Creando espacio..."
                        submitIcon={Check}
                    />
                )}
            </div>
        </>
    )
}
