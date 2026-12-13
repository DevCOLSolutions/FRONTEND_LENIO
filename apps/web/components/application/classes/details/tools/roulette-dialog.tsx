"use client"

import React, { useState, useEffect, useRef, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Sparkles, RotateCw, Trophy, UserCheck, History, RefreshCw, CalendarCheck, Users } from "lucide-react"
import { Estudiante } from "@/types/student"
import { RouletteCandidate, RouletteResponse } from "@/types/classroom-tools"
import { useClassRoulette } from "@/hooks/classes/use-classroom-tools"
import { useTodayAttendance, todayLocal } from "@/hooks/classes/use-today-attendance"
import { getStudentPhotoSource } from "@/hooks/classes/use-student-photo"
import { StudentAvatar } from "../students/student-avatar"
import { AttendanceScope, AttendanceScopeChoice } from "./attendance-scope-choice"
import { lenioPalette } from "@/lib/palette"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"
import confetti from "canvas-confetti"

interface RouletteDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    claseId?: string
    students: Estudiante[]
    className?: string
}

/** Orden de la paleta Lenio para que porciones vecinas no se parezcan (verde, amarillo, azul, complementarios). */
const WHEEL_ORDER = ["sage", "amber", "navy", "clay", "forest", "sand", "slate", "lavender", "mint", "ochre", "sky", "rose"]
const WHEEL_COLORS = WHEEL_ORDER
    .map((id) => lenioPalette.find((c) => c.id === id))
    .filter((c): c is (typeof lenioPalette)[number] => Boolean(c))

function readToken(name: string, fallback: string) {
    if (typeof window === "undefined") return fallback
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

export function RouletteDialog({ open, onOpenChange, claseId, students, className: classTitle }: RouletteDialogProps) {
    const [scope, setScope] = useState<AttendanceScope | null>(null)
    const [excludeParticipated, setExcludeParticipated] = useState<boolean>(true)
    const [participatedHistory, setParticipatedHistory] = useState<RouletteCandidate[]>([])
    const [winner, setWinner] = useState<RouletteCandidate | null>(null)
    const [isSpinning, setIsSpinning] = useState<boolean>(false)
    const [liveName, setLiveName] = useState<string>("")
    const [wheelSize, setWheelSize] = useState<number>(380)

    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const stageRef = useRef<HTMLDivElement | null>(null)
    const angleRef = useRef<number>(0)
    const animFrameRef = useRef<number | null>(null)
    const sizeRef = useRef<number>(380)

    const rouletteMutation = useClassRoulette(claseId)
    const attendance = useTodayAttendance(claseId, open)

    const studentById = useMemo(() => {
        const map = new Map<string, Estudiante>()
        students.forEach((s) => map.set(s.id || s.studentId || s.nanoId || "", s))
        return map
    }, [students])

    const presentCount = useMemo(
        () => students.filter((s) => attendance.presentIds.has(s.id || s.studentId || s.nanoId || "")).length,
        [students, attendance.presentIds]
    )

    // Al cerrar se reinicia todo, para que la próxima vez vuelva a preguntar por la asistencia
    useEffect(() => {
        if (!open) {
            setScope(null)
            setWinner(null)
            setParticipatedHistory([])
            setLiveName("")
            angleRef.current = 0
        }
    }, [open])

    const participatedIds = useMemo(() => new Set(participatedHistory.map((p) => p.studentId)), [participatedHistory])

    const activeCandidates: RouletteCandidate[] = useMemo(() => {
        return students
            .filter((s) => {
                const sid = s.id || s.studentId || s.nanoId || ""
                if (scope === "attendance" && !attendance.presentIds.has(sid)) return false
                if (excludeParticipated && participatedIds.has(sid)) return false
                return true
            })
            .map((s) => ({
                studentId: s.id || s.studentId || s.nanoId || "",
                firstName: s.nombre,
                lastName: s.apellido,
                fullName: `${s.nombre} ${s.apellido}`,
                studentCode: s.codigo,
                profilePictureUrl: s.profilePictureUrl,
            }))
    }, [students, scope, attendance.presentIds, excludeParticipated, participatedIds])

    const drawWheel = (angle: number, candidatesToDraw: RouletteCandidate[]) => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const size = sizeRef.current
        const dpr = window.devicePixelRatio || 1
        if (canvas.width !== Math.round(size * dpr)) {
            canvas.width = Math.round(size * dpr)
            canvas.height = Math.round(size * dpr)
            canvas.style.width = `${size}px`
            canvas.style.height = `${size}px`
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

        const centerX = size / 2
        const centerY = size / 2
        const radius = size / 2 - 8
        const scale = size / 380

        ctx.clearRect(0, 0, size, size)

        const count = candidatesToDraw.length
        if (count === 0) {
            ctx.beginPath()
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
            ctx.fillStyle = readToken("--muted", "#e2e8f0")
            ctx.fill()
            ctx.strokeStyle = readToken("--border", "#cbd5e1")
            ctx.lineWidth = 4
            ctx.stroke()
            ctx.fillStyle = readToken("--muted-foreground", "#64748b")
            ctx.font = `600 ${14 * scale}px system-ui, sans-serif`
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            ctx.fillText("Sin candidatos", centerX, centerY)
            return
        }

        const sliceAngle = (2 * Math.PI) / count
        const fontPx = Math.max(9, (count > 24 ? 10 : count > 14 ? 12 : 15) * scale)

        for (let i = 0; i < count; i++) {
            const candidate = candidatesToDraw[i]
            if (!candidate) continue
            const startAngle = angle + i * sliceAngle
            const endAngle = startAngle + sliceAngle

            // Colores de la paleta Lenio; la última porción no repite el color de la primera
            let colorIdx = i % WHEEL_COLORS.length
            if (count > 1 && i === count - 1 && colorIdx === 0) colorIdx = 1
            const color = WHEEL_COLORS[colorIdx]

            ctx.beginPath()
            ctx.moveTo(centerX, centerY)
            ctx.arc(centerX, centerY, radius, startAngle, endAngle)
            ctx.closePath()
            ctx.fillStyle = color?.hex ?? "#3E8B76"
            ctx.fill()
            ctx.strokeStyle = "rgba(255, 255, 255, 0.55)"
            ctx.lineWidth = 2
            ctx.stroke()

            ctx.save()
            ctx.translate(centerX, centerY)
            ctx.rotate(startAngle + sliceAngle / 2)
            ctx.textAlign = "right"
            ctx.textBaseline = "middle"
            ctx.fillStyle = color?.text ?? "#FFFFFF"
            ctx.font = `600 ${fontPx}px system-ui, sans-serif`
            const displayName = candidate.firstName.length > 12 ? candidate.firstName.slice(0, 11) + "…" : candidate.firstName
            ctx.fillText(displayName, radius - 18 * scale, 0)
            ctx.restore()
        }

        // Centro
        ctx.beginPath()
        ctx.arc(centerX, centerY, 30 * scale, 0, 2 * Math.PI)
        ctx.fillStyle = "#ffffff"
        ctx.shadowColor = "rgba(0,0,0,0.25)"
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.beginPath()
        ctx.arc(centerX, centerY, 22 * scale, 0, 2 * Math.PI)
        ctx.fillStyle = readToken("--primary", "#1F5E4D")
        ctx.fill()
        ctx.fillStyle = readToken("--primary-foreground", "#ffffff")
        ctx.font = `600 ${18 * scale}px system-ui, sans-serif`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("★", centerX, centerY)
    }

    // La ruleta ocupa todo el espacio disponible (sin scroll)
    useEffect(() => {
        const el = stageRef.current
        if (!el) return
        const observer = new ResizeObserver(() => {
            const next = Math.max(220, Math.floor(Math.min(el.clientWidth, el.clientHeight) - 24))
            sizeRef.current = next
            setWheelSize(next)
        })
        observer.observe(el)
        return () => observer.disconnect()
    }, [open, scope])

    // Dibuja los nombres en cuanto la ruleta aparece o cambian los candidatos
    useEffect(() => {
        if (open && scope) drawWheel(angleRef.current, activeCandidates)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, scope, activeCandidates, wheelSize])

    useEffect(() => {
        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
        }
    }, [])

    const handleSpin = async () => {
        if (isSpinning || !claseId || activeCandidates.length === 0) return

        setIsSpinning(true)
        setWinner(null)

        const excludedIds = excludeParticipated ? Array.from(participatedIds) : []
        const onlyPresent = scope === "attendance"

        try {
            const res: RouletteResponse = await rouletteMutation.mutateAsync({
                onlyPresent,
                attendanceDate: onlyPresent ? todayLocal() : undefined,
                excludedStudentIds: excludedIds,
            })

            const selected = res.selectedStudent
            const candidates = res.allCandidates && res.allCandidates.length > 0 ? res.allCandidates : activeCandidates

            let targetIdx = candidates.findIndex((c) => c.studentId === selected.studentId)
            if (targetIdx === -1) targetIdx = 0

            const count = candidates.length
            const sliceAngle = (2 * Math.PI) / count
            const currentAngle = angleRef.current
            const targetModAngle = (1.5 * Math.PI - (targetIdx + 0.5) * sliceAngle) % (2 * Math.PI)
            const normalizedTargetMod = (targetModAngle + 2 * Math.PI) % (2 * Math.PI)
            const normalizedCurrent = ((currentAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)

            let diff = normalizedTargetMod - normalizedCurrent
            if (diff <= 0) diff += 2 * Math.PI

            const extraSpins = 6 * (2 * Math.PI)
            const startAngle = currentAngle
            const finalAngle = currentAngle + extraSpins + diff

            const duration = 4800
            const startTime = performance.now()
            const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
            let lastIdx = -1

            const animate = (currentTime: number) => {
                const progress = Math.min((currentTime - startTime) / duration, 1)
                const nextAngle = startAngle + (finalAngle - startAngle) * easeOutCubic(progress)
                angleRef.current = nextAngle
                drawWheel(nextAngle, candidates)

                // Nombre que pasa bajo el puntero en cada momento: da sensación de azar
                const underPointer = (((1.5 * Math.PI - nextAngle) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
                const idx = Math.min(count - 1, Math.floor(underPointer / sliceAngle))
                if (idx !== lastIdx) {
                    lastIdx = idx
                    setLiveName(candidates[idx]?.fullName ?? "")
                }

                if (progress < 1) {
                    animFrameRef.current = requestAnimationFrame(animate)
                } else {
                    angleRef.current = finalAngle
                    setIsSpinning(false)
                    setLiveName("")
                    setWinner(selected)
                    setParticipatedHistory((prev) => [selected, ...prev])

                    confetti({
                        particleCount: 120,
                        spread: 80,
                        origin: { y: 0.6 },
                        colors: WHEEL_COLORS.map((c) => c.hex),
                    })
                    sileo.success({ title: "¡Estudiante seleccionado!", description: `${selected.fullName} ha sido elegido/a.` })
                }
            }

            animFrameRef.current = requestAnimationFrame(animate)
        } catch {
            setIsSpinning(false)
        }
    }

    const handleClearHistory = () => {
        setParticipatedHistory([])
        setWinner(null)
        sileo.success({
            title: "Historial reiniciado",
            description: "Todos los estudiantes vuelven a estar disponibles en la ruleta.",
        })
    }

    const avatarFor = (c: RouletteCandidate, className: string, fallbackClassName?: string) => {
        const st = studentById.get(c.studentId)
        return (
            <StudentAvatar
                src={st ? getStudentPhotoSource(st) : null}
                firstName={c.firstName}
                lastName={c.lastName}
                className={className}
                fallbackClassName={fallbackClassName}
            />
        )
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none">
                <DialogHeader className="shrink-0 border-b border-border bg-linear-to-br from-primary/15 via-primary/5 to-transparent px-6 py-4">
                    <div className="flex items-center gap-4 pr-8">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                            <Sparkles className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="text-xl font-semibold">Ruleta de participación</DialogTitle>
                            <DialogDescription className="truncate text-sm text-muted-foreground">
                                {classTitle ? `${classTitle} · ` : ""}Sortea turnos y respuestas de forma justa.
                            </DialogDescription>
                        </div>
                        {scope && (
                            <div className="ml-auto flex shrink-0 items-center gap-2">
                                <Badge variant="secondary" className="gap-1.5">
                                    {scope === "attendance" ? <CalendarCheck className="size-3.5" /> : <Users className="size-3.5" />}
                                    {scope === "attendance" ? "Solo presentes" : "Todo el curso"} · {activeCandidates.length}
                                </Badge>
                                <Button variant="outline" size="sm" disabled={isSpinning} onClick={() => { setScope(null); setWinner(null) }}>
                                    Cambiar
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogHeader>

                {!scope ? (
                    <AttendanceScopeChoice
                        title="Ruleta de participación"
                        attendance={attendance}
                        totalStudents={students.length}
                        presentCount={presentCount}
                        onChoose={setScope}
                    />
                ) : (
                    <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-[1fr_24rem]">
                        {/* Ruleta */}
                        <div className="flex min-h-0 flex-col items-center gap-4">
                            <div ref={stageRef} className="relative flex min-h-0 w-full flex-1 items-center justify-center">
                                <div className="relative">
                                    <div className="absolute -top-2 left-1/2 z-20 -translate-x-1/2">
                                        <div className="h-0 w-0 border-x-12 border-t-18 border-x-transparent border-t-primary drop-shadow-md" />
                                    </div>
                                    <div
                                        className={cn(
                                            "rounded-full bg-card p-2 shadow-lg ring-1 ring-border transition-shadow duration-500",
                                            isSpinning && "shadow-primary/30 ring-2 ring-primary/40"
                                        )}
                                    >
                                        <canvas ref={canvasRef} className="block select-none rounded-full" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex w-full shrink-0 flex-col items-center gap-2">
                                <div className="h-7 text-center text-lg font-semibold text-primary" aria-live="polite">
                                    {isSpinning ? liveName : ""}
                                </div>
                                <Button
                                    size="lg"
                                    onClick={handleSpin}
                                    disabled={isSpinning || activeCandidates.length === 0}
                                    className="h-12 w-full gap-2 text-base font-semibold shadow-md transition-transform hover:scale-[1.02] sm:w-72"
                                >
                                    <RotateCw className={cn("size-5", isSpinning && "animate-spin")} />
                                    {isSpinning ? "Girando…" : "¡Girar ruleta!"}
                                </Button>
                                {activeCandidates.length === 0 && (
                                    <p className="text-center text-xs text-destructive">No hay estudiantes elegibles con los filtros actuales.</p>
                                )}
                            </div>
                        </div>

                        {/* Resultado, opciones e historial */}
                        <div className="flex min-h-0 flex-col gap-4">
                            {winner ? (
                                <div className="animate-in zoom-in-95 fade-in-0 shrink-0 rounded-lg border border-primary/40 bg-linear-to-br from-primary/15 to-primary/5 p-4 text-center duration-300">
                                    <div className="relative mx-auto w-fit">
                                        {avatarFor(winner, "size-20 ring-4 ring-primary/30", "bg-primary text-xl font-semibold text-primary-foreground")}
                                        <div className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-card">
                                            <Trophy className="size-4" />
                                        </div>
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground">Le toca a</p>
                                    <h4 className="text-xl font-semibold leading-tight text-foreground wrap-break-word">{winner.fullName}</h4>
                                </div>
                            ) : (
                                <div className="flex shrink-0 flex-col items-center gap-2 rounded-lg border border-dashed border-border p-4 text-center">
                                    <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                        <UserCheck className="size-5" />
                                    </div>
                                    <p className="text-sm font-medium">Aún no hay elegido</p>
                                    <p className="text-xs text-muted-foreground">Gira la ruleta para sortear un estudiante.</p>
                                </div>
                            )}

                            <label className="flex shrink-0 cursor-pointer select-none items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
                                <div className="min-w-0">
                                    <span className="block text-sm font-medium text-foreground">Excluir los ya elegidos</span>
                                    <span className="block text-xs text-muted-foreground">No repite alumnos en esta sesión</span>
                                </div>
                                <Switch checked={excludeParticipated} onCheckedChange={setExcludeParticipated} />
                            </label>

                            <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border bg-card">
                                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border p-3">
                                    <h4 className="flex items-center gap-2 text-sm font-medium">
                                        <History className="size-4 text-muted-foreground" />
                                        Ya participaron ({participatedHistory.length})
                                    </h4>
                                    {participatedHistory.length > 0 && (
                                        <Button variant="ghost" size="sm" onClick={handleClearHistory}>
                                            <RefreshCw className="size-4" />
                                            Reiniciar
                                        </Button>
                                    )}
                                </div>
                                {participatedHistory.length === 0 ? (
                                    <p className="p-4 text-center text-xs text-muted-foreground">Aquí aparecerán los estudiantes que vayan saliendo.</p>
                                ) : (
                                    <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
                                        {participatedHistory.map((item, idx) => (
                                            <li key={`${item.studentId}-${idx}`} className="animate-in fade-in-0 slide-in-from-top-1 flex items-center justify-between gap-2 px-3 py-2 text-sm">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    {avatarFor(item, "size-6 shrink-0", "bg-muted text-xs")}
                                                    <span className="truncate">{item.fullName}</span>
                                                </div>
                                                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">#{participatedHistory.length - idx}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
