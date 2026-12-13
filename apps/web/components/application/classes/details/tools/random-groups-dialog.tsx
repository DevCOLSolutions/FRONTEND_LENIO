"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import {
    Users,
    Crown,
    Shuffle,
    Copy,
    Check,
    Settings2,
    Sparkles,
    Loader2,
    RotateCw,
    UserX,
    Filter,
} from "lucide-react"
import { Estudiante } from "@/types/student"
import {
    RandomGroupDto,
    RandomGroupsResponse,
    SelectedGroupLeaderDto,
} from "@/types/classroom-tools"
import {
    useGenerateRandomGroups,
    usePickRandomGroupStudent,
} from "@/hooks/classes/use-classroom-tools"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"
import { useTodayAttendance } from "@/hooks/classes/use-today-attendance"
import { getStudentPhotoSource } from "@/hooks/classes/use-student-photo"
import { StudentAvatar } from "../students/student-avatar"
import { AttendanceScope, AttendanceScopeChoice } from "./attendance-scope-choice"
import { lenioPalette } from "@/lib/palette"

interface RandomGroupsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    claseId?: string
    students: Estudiante[]
    className?: string
}

/** Colores de los equipos: paleta Lenio, alternando familias para que equipos vecinos se distingan. */
const GROUP_COLORS = ["sage", "amber", "slate", "clay", "forest", "sand", "lavender", "rose", "navy", "ochre", "mint", "sky"]
    .map((id) => lenioPalette.find((c) => c.id === id))
    .filter((c): c is (typeof lenioPalette)[number] => Boolean(c))

function shuffled<T>(list: T[]): T[] {
    const arr = [...list]
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j] as T, arr[i] as T]
    }
    return arr
}

export function RandomGroupsDialog({
    open,
    onOpenChange,
    claseId,
    students,
    className: classTitle,
}: RandomGroupsDialogProps) {
    // Mode: 'byCount' (cuántos grupos crear) or 'bySize' (máximo alumnos por grupo)
    const [mode, setMode] = useState<"byCount" | "bySize">("byCount")
    const [groupCount, setGroupCount] = useState<number>(3)
    const [groupSize, setGroupSize] = useState<number>(4)
    const [balanceByGender, setBalanceByGender] = useState<boolean>(false)
    const [balanceByPerformance, setBalanceByPerformance] = useState<boolean>(false)
    const [pickLeader, setPickLeader] = useState<boolean>(true)
    const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())
    const [showExclusionList, setShowExclusionList] = useState<boolean>(false)
    const [scope, setScope] = useState<AttendanceScope | null>(null)
    const [isShuffling, setIsShuffling] = useState<boolean>(false)
    const [shuffleOrder, setShuffleOrder] = useState<Estudiante[]>([])

    // Results state
    const [resultGroups, setResultGroups] = useState<RandomGroupDto[] | null>(null)
    const [copied, setCopied] = useState<boolean>(false)
    const [reRollingLeaderGroupId, setReRollingLeaderGroupId] = useState<number | null>(null)

    const attendance = useTodayAttendance(claseId, open)
    const generateMutation = useGenerateRandomGroups(claseId)
    const pickStudentMutation = usePickRandomGroupStudent(claseId)

    const idOf = (s: Estudiante, idx = 0) => s.id || s.studentId || s.nanoId || String(idx)

    const studentById = useMemo(() => {
        const map = new Map<string, Estudiante>()
        students.forEach((s, i) => map.set(idOf(s, i), s))
        return map
    }, [students])

    const presentCount = useMemo(
        () => students.filter((s, i) => attendance.presentIds.has(idOf(s, i))).length,
        [students, attendance.presentIds]
    )

    // Al cerrar se reinicia, para que la próxima vez vuelva a preguntar por la asistencia
    useEffect(() => {
        if (!open) {
            setScope(null)
            setResultGroups(null)
            setExcludedIds(new Set())
            setShowExclusionList(false)
            setIsShuffling(false)
        }
    }, [open])

    const handleChooseScope = (next: AttendanceScope) => {
        setScope(next)
        setResultGroups(null)
        // Con asistencia, los ausentes quedan excluidos de entrada (se puede ajustar a mano)
        setExcludedIds(
            next === "attendance"
                ? new Set(students.filter((s, i) => !attendance.presentIds.has(idOf(s, i))).map((s, i) => idOf(s, i)))
                : new Set()
        )
    }

    // Mientras se sortea, los nombres se barajan a la vista
    useEffect(() => {
        if (!isShuffling) return
        const pool = students.filter((s, i) => !excludedIds.has(idOf(s, i)))
        setShuffleOrder(shuffled(pool))
        const timer = setInterval(() => setShuffleOrder(shuffled(pool)), 140)
        return () => clearInterval(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isShuffling])

    const toggleExclude = (id: string) => {
        setExcludedIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const handleGenerate = async () => {
        if (!claseId) return

        const activeCount = students.length - excludedIds.size
        if (activeCount < 2) {
            sileo.error({
                title: "Estudiantes insuficientes",
                description: "Se necesitan al menos 2 estudiantes activos para armar grupos.",
            })
            return
        }

        setIsShuffling(true)
        try {
            const [res] = await Promise.all([generateMutation.mutateAsync({
                groupCount: mode === "byCount" ? groupCount : null,
                groupSize: mode === "bySize" ? groupSize : null,
                balanceByGender,
                balanceByPerformance,
                pickRandomLeaderPerGroup: pickLeader,
                excludedStudentIds: Array.from(excludedIds),
            }), new Promise((resolve) => setTimeout(resolve, 2000))])

            if (res?.groups) {
                setResultGroups(res.groups)
                sileo.success({
                    title: "¡Grupos generados!",
                    description: `Se crearon ${res.groups.length} grupos con ${res.totalStudents} estudiantes.`,
                })
            }
        } catch {
            // Manejado en onError del hook
        } finally {
            setIsShuffling(false)
        }
    }

    const handleRePickLeader = async (groupNumber: number, group: RandomGroupDto) => {
        if (!claseId || group.members.length === 0) return
        setReRollingLeaderGroupId(groupNumber)

        try {
            const picked = await pickStudentMutation.mutateAsync({
                studentPublicIds: group.members.map((m) => m.studentId),
            })

            if (picked) {
                const newLeader: SelectedGroupLeaderDto = {
                    studentId: picked.studentId,
                    fullName: picked.fullName,
                    profilePictureUrl: picked.profilePictureUrl,
                }

                setResultGroups((prev) =>
                    prev
                        ? prev.map((g) =>
                              g.groupNumber === groupNumber
                                  ? { ...g, selectedLeader: newLeader }
                                  : g
                          )
                        : null
                )

                sileo.success({
                    title: "Nuevo líder asignado",
                    description: `${picked.fullName} es el nuevo líder del ${group.groupName}.`,
                })
            }
        } catch {
            // Manejado en onError del hook
        } finally {
            setReRollingLeaderGroupId(null)
        }
    }

    const handleCopyGroups = () => {
        if (!resultGroups || resultGroups.length === 0) return

        let text = `📋 Equipos de Clase: ${classTitle || ""}\n`
        text += `Total grupos: ${resultGroups.length}\n\n`

        resultGroups.forEach((g) => {
            text += `👥 ${g.groupName.toUpperCase()}\n`
            if (g.selectedLeader) {
                text += `   ⭐ Líder: ${g.selectedLeader.fullName}\n`
            }
            g.members.forEach((m, idx) => {
                const isLeader = g.selectedLeader?.studentId === m.studentId
                text += `   ${idx + 1}. ${m.fullName}${isLeader ? " (Líder)" : ""}\n`
            })
            text += "\n"
        })

        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        sileo.success({
            title: "Copiado",
            description: "La lista de grupos se copió al portapapeles.",
        })
    }

    const activeStudentsCount = students.length - excludedIds.size
    const avatarOf = (m: { studentId: string; firstName: string; lastName: string }, className: string) => {
        const st = studentById.get(m.studentId)
        return (
            <StudentAvatar
                src={st ? getStudentPhotoSource(st) : null}
                firstName={m.firstName}
                lastName={m.lastName}
                className={className}
                fallbackClassName="bg-muted text-[10px] font-medium"
            />
        )
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none">
                <DialogHeader className="shrink-0 border-b border-border bg-linear-to-br from-primary/15 via-primary/5 to-transparent px-6 py-4">
                    <div className="flex items-center gap-4 pr-8">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                            <Users className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
                                Grupos aleatorios
                                <Sparkles className="size-4 animate-pulse text-primary" />
                            </DialogTitle>
                            <DialogDescription className="truncate text-sm text-muted-foreground">
                                {classTitle ? `${classTitle} · ` : ""}Arma equipos al instante para dinámicas y proyectos.
                            </DialogDescription>
                        </div>
                        {scope && (
                            <div className="ml-auto flex shrink-0 items-center gap-2">
                                {resultGroups && !isShuffling && (
                                    <>
                                        <Button variant="outline" onClick={handleCopyGroups} className="gap-1.5">
                                            {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                                            {copied ? "Copiado" : "Copiar lista"}
                                        </Button>
                                        <Button onClick={handleGenerate} disabled={generateMutation.isPending} className="gap-1.5">
                                            <RotateCw className="size-4" />
                                            Re-sortear
                                        </Button>
                                    </>
                                )}
                                <Button variant="outline" disabled={isShuffling} onClick={() => { setScope(null); setResultGroups(null) }}>
                                    Cambiar asistencia
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogHeader>

                {!scope ? (
                    <AttendanceScopeChoice
                        title="Grupos aleatorios"
                        attendance={attendance}
                        totalStudents={students.length}
                        presentCount={presentCount}
                        onChoose={handleChooseScope}
                    />
                ) : (
                    <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-[20rem_1fr]">
                        {/* Parámetros */}
                        <aside className="flex min-h-0 flex-col gap-4 rounded-lg border border-border bg-card p-4">
                            <div className="flex shrink-0 items-center justify-between gap-2">
                                <h4 className="flex items-center gap-2 text-sm font-medium">
                                    <Settings2 className="size-4 text-muted-foreground" />
                                    Parámetros
                                </h4>
                                <span className="text-xs text-muted-foreground">
                                    <strong className="text-foreground">{activeStudentsCount}</strong> de {students.length} alumnos
                                </span>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">Modalidad</Label>
                                <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                                    {(["byCount", "bySize"] as const).map((m) => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => setMode(m)}
                                            className={cn(
                                                "cursor-pointer rounded-md py-1 text-xs font-medium transition-all",
                                                mode === m ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                                            )}
                                        >
                                            {m === "byCount" ? "N° grupos" : "Por tamaño"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">{mode === "byCount" ? "Cantidad de grupos" : "Alumnos por grupo"}</Label>
                                <Input
                                    type="number"
                                    min={2}
                                    max={mode === "byCount" ? Math.max(2, activeStudentsCount) : activeStudentsCount}
                                    value={mode === "byCount" ? groupCount : groupSize}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value, 10) || 2
                                        if (mode === "byCount") setGroupCount(val)
                                        else setGroupSize(val)
                                    }}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs">Criterios</Label>
                                {[
                                    { label: "Balancear por género", value: balanceByGender, set: setBalanceByGender },
                                    { label: "Balancear por desempeño", value: balanceByPerformance, set: setBalanceByPerformance },
                                    { label: "Elegir líder", value: pickLeader, set: setPickLeader },
                                ].map((o) => (
                                    <label key={o.label} className="flex cursor-pointer select-none items-center justify-between gap-2 text-sm">
                                        <span>{o.label}</span>
                                        <Switch checked={o.value} onCheckedChange={o.set} />
                                    </label>
                                ))}
                            </div>

                            <div className="flex min-h-0 flex-1 flex-col gap-2 border-t border-border pt-3">
                                <div className="flex shrink-0 items-center justify-between">
                                    <button
                                        type="button"
                                        onClick={() => setShowExclusionList(!showExclusionList)}
                                        className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                                    >
                                        <UserX className="size-4" />
                                        {excludedIds.size > 0 ? `Excluidos (${excludedIds.size})` : "Excluir alumnos"}
                                    </button>
                                    {excludedIds.size > 0 && (
                                        <Button variant="ghost" size="sm" onClick={() => setExcludedIds(new Set())}>
                                            Limpiar
                                        </Button>
                                    )}
                                </div>
                                {showExclusionList && (
                                    <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto rounded-lg border border-border p-1">
                                        {students.map((st, idx) => {
                                            const sid = idOf(st, idx)
                                            const isExcluded = excludedIds.has(sid)
                                            return (
                                                <button
                                                    key={sid}
                                                    type="button"
                                                    onClick={() => toggleExclude(sid)}
                                                    className={cn(
                                                        "block w-full cursor-pointer truncate rounded px-2 py-1 text-left text-xs transition-colors",
                                                        isExcluded ? "bg-destructive-subtle text-destructive line-through" : "text-foreground hover:bg-muted"
                                                    )}
                                                    title={isExcluded ? "Clic para incluir" : "Clic para excluir"}
                                                >
                                                    {st.nombre} {st.apellido}
                                                </button>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>

                            {!resultGroups && !isShuffling && (
                                <Button size="lg" onClick={handleGenerate} disabled={generateMutation.isPending} className="mt-auto w-full shrink-0 gap-2 shadow-md transition-transform hover:scale-[1.02]">
                                    <Shuffle className="size-4" />
                                    Generar grupos
                                </Button>
                            )}
                        </aside>

                        {/* Resultado */}
                        <section className="flex min-h-0 flex-col gap-3">
                            {isShuffling ? (
                                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-hidden rounded-lg border border-dashed border-primary/40 bg-primary/5 p-6">
                                    <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                                        <Shuffle className="size-5 animate-pulse" />
                                        Sorteando equipos…
                                    </div>
                                    <div className="flex max-h-full flex-wrap content-center justify-center gap-2 overflow-hidden">
                                        {shuffleOrder.slice(0, 40).map((st, i) => {
                                            const color = GROUP_COLORS[i % GROUP_COLORS.length]
                                            return (
                                                <span
                                                    key={idOf(st, i)}
                                                    className="animate-in zoom-in-90 rounded-full px-3 py-1 text-sm font-medium shadow-xs duration-150"
                                                    style={{ backgroundColor: color?.hex, color: color?.text }}
                                                >
                                                    {st.nombre}
                                                </span>
                                            )
                                        })}
                                    </div>
                                </div>
                            ) : resultGroups ? (
                                <>
                                    <div className="flex shrink-0 items-center justify-between">
                                        <h3 className="text-sm font-medium">Equipos conformados ({resultGroups.length})</h3>
                                        <span className="text-xs text-muted-foreground">
                                            ~{Math.round(activeStudentsCount / resultGroups.length)} alumnos por equipo
                                        </span>
                                    </div>
                                    <div className="grid min-h-0 flex-1 auto-rows-fr gap-4 [grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))]">
                                        {resultGroups.map((group, gIdx) => {
                                            const color = GROUP_COLORS[gIdx % GROUP_COLORS.length]
                                            const isReRolling = reRollingLeaderGroupId === group.groupNumber
                                            return (
                                                <div
                                                    key={group.groupNumber}
                                                    style={{ animationDelay: `${Math.min(gIdx, 8) * 90}ms`, borderColor: color?.hex }}
                                                    className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-3 fill-mode-backwards flex min-h-0 flex-col overflow-hidden rounded-lg border-2 bg-card shadow-xs duration-500"
                                                >
                                                    <div
                                                        className="flex shrink-0 items-center justify-between px-3 py-2"
                                                        style={{ backgroundColor: color?.hex, color: color?.text }}
                                                    >
                                                        <span className="truncate text-sm font-semibold">{group.groupName}</span>
                                                        <span className="shrink-0 text-xs font-medium opacity-90">
                                                            {group.members.length} {group.members.length === 1 ? "alumno" : "alumnos"}
                                                        </span>
                                                    </div>

                                                    {group.selectedLeader && (
                                                        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-warning-subtle px-3 py-1.5 text-xs">
                                                            <div className="flex min-w-0 items-center gap-2">
                                                                <Crown className="size-3.5 shrink-0 fill-warning text-warning" />
                                                                <span className="truncate font-medium text-foreground">Líder: {group.selectedLeader.fullName}</span>
                                                            </div>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                disabled={isReRolling}
                                                                onClick={() => handleRePickLeader(group.groupNumber, group)}
                                                                title="Elegir otro líder al azar en este grupo"
                                                            >
                                                                {isReRolling ? <Loader2 className="size-3.5 animate-spin" /> : <Shuffle className="size-3.5" />}
                                                                Cambiar
                                                            </Button>
                                                        </div>
                                                    )}

                                                    <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
                                                        {group.members.map((member, mIdx) => {
                                                            const isLeader = group.selectedLeader?.studentId === member.studentId
                                                            return (
                                                                <li
                                                                    key={member.studentId}
                                                                    style={{ animationDelay: `${gIdx * 90 + mIdx * 45 + 250}ms` }}
                                                                    className={cn(
                                                                        "animate-in fade-in-0 slide-in-from-left-2 fill-mode-backwards flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-sm duration-300",
                                                                        isLeader && "bg-warning-subtle font-medium"
                                                                    )}
                                                                >
                                                                    <div className="flex min-w-0 items-center gap-2">
                                                                        {avatarOf(member, "size-6 shrink-0")}
                                                                        <span className="truncate">{member.fullName}</span>
                                                                    </div>
                                                                    {isLeader && <Crown className="size-3.5 shrink-0 fill-warning text-warning" />}
                                                                </li>
                                                            )
                                                        })}
                                                    </ul>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </>
                            ) : (
                                <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border text-center text-muted-foreground">
                                    <Shuffle className="mb-3 size-10 text-muted-foreground/40" />
                                    <p className="text-sm font-medium">Aún no se han generado los grupos</p>
                                    <p className="mt-1 max-w-sm text-xs">Ajusta los parámetros y pulsa &ldquo;Generar grupos&rdquo; para armar los equipos.</p>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
