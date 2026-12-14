"use client"

import React, { useState, useEffect, useRef } from 'react'
import { useWorkspaceStore } from '@/store/workspace-store'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Badge } from '@workspace/ui/components/badge'
import { Switch } from '@workspace/ui/components/switch'
import { Separator } from '@workspace/ui/components/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select'
import {
    Settings,
    UserCheck,
    GraduationCap,
    Calendar,
    Bell,
    Bot,
    Sparkles,
    FolderKanban,
    BookOpen,
    Palette,
    Plug,
    Download,
    ShieldCheck,
    History,
    AlertTriangle,
    Search,
    CheckCircle2,
    Save,
    Plus,
    Trash2,
    UploadCloud,
    Archive,
    Building2,
    User,
    School,
    Check,
    Loader2,
    Camera,
    Upload,
    X,
} from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover'
import { lenioPalette } from '@/lib/palette'
import { lenioIcons } from '@/lib/icons'
import { WorkspaceIcon } from '../workspace/workspace-icons'
import { useUpdateWorkspace } from '@/hooks/workspace/use-update-workspace'
import { useActiveAcademicYear } from '@/hooks/academic/use-academic-years'
import { sileo } from 'sileo'
import { cn } from '@workspace/ui/lib/utils'

import { SETTINGS_TABS, SettingsTabId } from '@/lib/settings-tabs'
import { useRouter, useParams } from 'next/navigation'
import WorkspaceDocumentSettingsView from "./documents/workspace-document-settings-view"
import { ClassCalendarSettingsView } from "./class-calendar-settings-view"



interface WorkspaceSettingsContainerProps {
    initialSection?: SettingsTabId
}

export function WorkspaceSettingsContainer({ initialSection = "general" }: WorkspaceSettingsContainerProps) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const setActiveWorkspace = useWorkspaceStore((s) => s.setActive)
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId: string }>()

    const wsTypeStr = String(activeWorkspace?.type ?? "").toLowerCase()
    const isInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (activeWorkspace?.type as unknown) === 2
    const isOwnerOrAdmin =
        (activeWorkspace?.myRole ?? "").toLowerCase() === "owner" ||
        (activeWorkspace?.myRole ?? "").toLowerCase() === "admin"
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || nanoId || ""

    const maxSeats = activeWorkspace?.maxSeats ?? 5
    const membersCount = activeWorkspace?.membersCount ?? 1
    const availableSeats = Math.max(0, maxSeats - membersCount)
    const seatPercentage = Math.min(100, Math.round((membersCount / (maxSeats || 1)) * 100))
    const isTrial = (activeWorkspace?.subscriptionStatus ?? "").toLowerCase() === "trialing" || true
    const trialDays = activeWorkspace?.trialDaysRemaining ?? 15

    const [activeTab, setActiveTab] = useState<SettingsTabId>(initialSection)
    const [isSaved, setIsSaved] = useState(false)

    useEffect(() => {
        const institutionalTabs: string[] = [
            "students", "grades", "workload", "schedule", "grading-scale",
            "members", "teams", "seats", "institution"
        ]
        if (nanoId && institutionalTabs.includes(initialSection)) {
            router.replace(`/w/${nanoId}/academic/${initialSection}`)
            return
        }

        if (initialSection && initialSection !== activeTab) {
            setActiveTab(initialSection)
        }
    }, [initialSection, nanoId, router, activeTab])

    const changeTab = (tabId: SettingsTabId) => {
        setActiveTab(tabId)
        if (nanoId) {
            if (tabId === "general") {
                router.push(`/w/${nanoId}/settings`)
            } else {
                router.push(`/w/${nanoId}/settings/${tabId}`)
            }
        }
    }

    // State for General
    const [wsName, setWsName] = useState(activeWorkspace?.name ?? "")
    const [wsDesc, setWsDesc] = useState(activeWorkspace?.description ?? "")
    const [wsPalette, setWsPalette] = useState(activeWorkspace?.paletteId ?? "sage")
    const [wsIcon, setWsIcon] = useState(activeWorkspace?.iconId ?? "emoji-rocket")
    const [wsStatus, setWsStatus] = useState<"activa" | "archivada">("activa")
    const [wsLogoUrl, setWsLogoUrl] = useState<string | null>(activeWorkspace?.logoUrl ?? null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // State for Teacher Profile
    const [profName, setProfName] = useState("Andrés Felipe Carvajal")
    const [profRole, setProfRole] = useState("Docente titular")
    const [profArea, setProfArea] = useState("Matemáticas")
    const [profSubjects, setProfSubjects] = useState(["Matemáticas 7°", "Cálculo 11°", "Álgebra 8°"])
    const [newSubject, setNewSubject] = useState("")
    const [profGrades, setProfGrades] = useState(["7°", "8°", "9°", "11°"])
    const [profInstitution, setProfInstitution] = useState("Colegio San José")
    const [profCity, setProfCity] = useState("Bogotá, Colombia")
    const [profContextEdu, setProfContextEdu] = useState("Educación básica secundaria y media")
    const [profCountry, setProfCountry] = useState("Colombia")

    // State for Academic Preferences
    const { selectedYearNumber } = useActiveAcademicYear()
    const [gradingScale, setGradingScale] = useState("1.0 - 5.0")
    const [minGrade, setMinGrade] = useState("1.0")
    const [maxGrade, setMaxGrade] = useState("5.0")
    const [passingGrade, setPassingGrade] = useState("3.0")
    const [decimals, setDecimals] = useState("1")
    const [roundingMethod, setRoundingMethod] = useState("estandar")
    const [academicYear, setAcademicYear] = useState(() => String(selectedYearNumber || new Date().getFullYear()))
    const [periodCount, setPeriodCount] = useState("4")

    // State for Agenda
    const [defaultAgendaView, setDefaultAgendaView] = useState("semana")
    const [startTime, setStartTime] = useState("06:50")
    const [endTime, setEndTime] = useState("18:00")
    const [workingDays, setWorkingDays] = useState({ lun: true, mar: true, mie: true, jue: true, vie: true, sab: false, dom: false })

    // State for AI
    const [aiModel, setAiModel] = useState("lenio-edu-pro")
    const [aiCreativity, setAiCreativity] = useState("equilibrado")
    const [aiLanguage, setAiLanguage] = useState("es")
    const [aiResponseLength, setAiResponseLength] = useState("adaptativa")
    const [aiAutoSuggestions, setAiAutoSuggestions] = useState(true)
    const [aiPedagogyPriorities, setAiPedagogyPriorities] = useState({
        pedagogia: true,
        claridad: true,
        creatividad: true,
        rigor: true,
        profesional: true,
        adaptarNivel: true
    })
    const [aiContextSources, setAiContextSources] = useState({
        perfil: true,
        asignaturas: true,
        preferencias: true,
        documentos: true,
        recursos: true
    })

    // State for Repositorio
    const [repoDefaultView, setRepoDefaultView] = useState("grid")
    const [repoAutoFolders, setRepoAutoFolders] = useState(true)
    const [repoSuggestTags, setRepoSuggestTags] = useState(true)

    // State for Privacy
    const [allowAiWorkspaceData, setAllowAiWorkspaceData] = useState(true)
    const [studentDataProtection, setStudentDataProtection] = useState(true)


    const updateMutation = useUpdateWorkspace()

    const prevWsIdRef = useRef<string | null>(null)

    useEffect(() => {
        if (activeWorkspace && activeWorkspace.publicId !== prevWsIdRef.current) {
            prevWsIdRef.current = activeWorkspace.publicId || null
            if (activeWorkspace.name) setWsName(activeWorkspace.name)
            if (activeWorkspace.paletteId) setWsPalette(activeWorkspace.paletteId)
            if (activeWorkspace.iconId) setWsIcon(activeWorkspace.iconId)
            if (activeWorkspace.description !== undefined) setWsDesc(activeWorkspace.description || "")
            if (activeWorkspace.logoUrl !== undefined) setWsLogoUrl(activeWorkspace.logoUrl)
        }
    }, [activeWorkspace?.publicId])

    const parseEducationalLevel = (level?: string | number | null): number | null => {
        if (!level) return 1
        if (typeof level === "number") return level
        const l = level.toLowerCase()
        if (l === "k12" || l === "k-12") return 1
        if (l.includes("higher") || l.includes("universit")) return 2
        if (l.includes("bootcamp") || l.includes("technic")) return 3
        const parsed = parseInt(level, 10)
        return isNaN(parsed) ? 1 : parsed
    }

    const isDirty =
        wsName.trim() !== (activeWorkspace?.name || "").trim() ||
        wsDesc.trim() !== (activeWorkspace?.description || "").trim()

    const handleSaveGeneral = () => {
        const targetId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId
        if (!targetId || !wsName.trim()) return

        const newName = wsName.trim()
        const newDesc = wsDesc.trim()

        updateMutation.mutate(
            {
                publicId: targetId,
                payload: {
                    name: newName,
                    description: newDesc || null,
                    logoUrl: wsLogoUrl ?? activeWorkspace?.logoUrl ?? null,
                    country: activeWorkspace?.country || null,
                    timezone: activeWorkspace?.timezone || null,
                    currency: activeWorkspace?.currency || null,
                    language: activeWorkspace?.language || null,
                    educationalLevel: parseEducationalLevel(activeWorkspace?.educationalLevel),
                    institutionName: activeWorkspace?.institutionName || null,
                    institutionType: activeWorkspace?.institutionType || null,
                    website: activeWorkspace?.website || null,
                    contactEmail: activeWorkspace?.contactEmail || null,
                    paletteId: wsPalette,
                    iconId: wsIcon || null,
                },
            },
            {
                onSuccess: () => {
                    setIsSaved(true)
                    setTimeout(() => setIsSaved(false), 2500)
                    sileo.success({
                        title: "Cambios guardados",
                        description: "La información del espacio de trabajo ha sido actualizada.",
                    })
                },
            }
        )
    }

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string
            if (dataUrl) {
                setWsLogoUrl(dataUrl)
                const targetId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId
                if (targetId) {
                    updateMutation.mutate(
                        {
                            publicId: targetId,
                            payload: {
                                name: wsName,
                                description: wsDesc || null,
                                logoUrl: dataUrl,
                                country: activeWorkspace?.country || null,
                                timezone: activeWorkspace?.timezone || null,
                                currency: activeWorkspace?.currency || null,
                                language: activeWorkspace?.language || null,
                                educationalLevel: parseEducationalLevel(activeWorkspace?.educationalLevel),
                                institutionName: activeWorkspace?.institutionName || null,
                                institutionType: activeWorkspace?.institutionType || null,
                                website: activeWorkspace?.website || null,
                                contactEmail: activeWorkspace?.contactEmail || null,
                                paletteId: wsPalette,
                                iconId: wsIcon || null,
                            },
                        },
                        {
                            onSuccess: () => {
                                sileo.success({
                                    title: "Foto actualizada",
                                    description: "La foto del espacio de trabajo ha sido actualizada correctamente.",
                                })
                            },
                        }
                    )
                }
            }
        }
        reader.readAsDataURL(file)
    }

    const handleRemoveLogo = () => {
        setWsLogoUrl(null)
        const targetId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId
        if (targetId) {
            updateMutation.mutate(
                {
                    publicId: targetId,
                    payload: {
                        name: wsName,
                        description: wsDesc || null,
                        logoUrl: null,
                        country: activeWorkspace?.country || null,
                        timezone: activeWorkspace?.timezone || null,
                        currency: activeWorkspace?.currency || null,
                        language: activeWorkspace?.language || null,
                        educationalLevel: parseEducationalLevel(activeWorkspace?.educationalLevel),
                        institutionName: activeWorkspace?.institutionName || null,
                        institutionType: activeWorkspace?.institutionType || null,
                        website: activeWorkspace?.website || null,
                        contactEmail: activeWorkspace?.contactEmail || null,
                        paletteId: wsPalette,
                        iconId: wsIcon || null,
                    },
                },
                {
                    onSuccess: () => {
                        sileo.success({
                            title: "Foto eliminada",
                            description: "Se restauró el ícono del espacio de trabajo.",
                        })
                    },
                }
            )
        }
    }

    const handlePaletteSelect = (newPaletteId: string) => {
        setWsPalette(newPaletteId)
        const targetId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId
        const paletteName = lenioPalette.find((p) => p.id === newPaletteId)?.name || newPaletteId
        if (targetId) {
            updateMutation.mutate(
                {
                    publicId: targetId,
                    payload: {
                        name: wsName,
                        description: wsDesc || null,
                        logoUrl: wsLogoUrl ?? activeWorkspace?.logoUrl ?? null,
                        country: activeWorkspace?.country || null,
                        timezone: activeWorkspace?.timezone || null,
                        currency: activeWorkspace?.currency || null,
                        language: activeWorkspace?.language || null,
                        educationalLevel: parseEducationalLevel(activeWorkspace?.educationalLevel),
                        institutionName: activeWorkspace?.institutionName || null,
                        institutionType: activeWorkspace?.institutionType || null,
                        website: activeWorkspace?.website || null,
                        contactEmail: activeWorkspace?.contactEmail || null,
                        paletteId: newPaletteId,
                        iconId: wsIcon || null,
                    },
                },
                {
                    onSuccess: () => {
                        setIsSaved(true)
                        setTimeout(() => setIsSaved(false), 3000)
                        sileo.success({
                            title: "Color modificado",
                            description: `Se modificó el color del espacio a "${paletteName}".`,
                        })
                    },
                }
            )
        }
    }

    const handleIconSelect = (newIconId: string) => {
        setWsIcon(newIconId)
        const targetId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId
        const iconLabel = lenioIcons.find((i) => i.id === newIconId)?.label || newIconId
        if (targetId) {
            updateMutation.mutate(
                {
                    publicId: targetId,
                    payload: {
                        name: wsName,
                        description: wsDesc || null,
                        logoUrl: wsLogoUrl ?? activeWorkspace?.logoUrl ?? null,
                        country: activeWorkspace?.country || null,
                        timezone: activeWorkspace?.timezone || null,
                        currency: activeWorkspace?.currency || null,
                        language: activeWorkspace?.language || null,
                        educationalLevel: parseEducationalLevel(activeWorkspace?.educationalLevel),
                        institutionName: activeWorkspace?.institutionName || null,
                        institutionType: activeWorkspace?.institutionType || null,
                        website: activeWorkspace?.website || null,
                        contactEmail: activeWorkspace?.contactEmail || null,
                        paletteId: wsPalette,
                        iconId: newIconId,
                    },
                },
                {
                    onSuccess: () => {
                        setIsSaved(true)
                        setTimeout(() => setIsSaved(false), 3000)
                        sileo.success({
                            title: "Ícono modificado",
                            description: `Se modificó el ícono del espacio a "${iconLabel}".`,
                        })
                    },
                }
            )
        }
    }

    const currentPalette = lenioPalette.find((p) => p.id === wsPalette)

    return (
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                        {/* SECTION: GENERAL */}
                        {activeTab === "general" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-0.5">
                                        <h2 className="text-lg tracking-tight text-foreground">Configuraciones del espacio de trabajo</h2>
                                        <p className="text-xs text-muted-foreground">Identidad, aspecto y estado de este espacio de trabajo</p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleSaveGeneral}
                                        disabled={updateMutation.isPending || !isDirty}
                                        className="text-xs gap-1.5 h-8 shrink-0"
                                    >
                                        {updateMutation.isPending ? (
                                            <>
                                                <Loader2 className="size-3.5 animate-spin" />
                                                <span>Guardando...</span>
                                            </>
                                        ) : isSaved ? (
                                            <>
                                                <Check className="size-3.5 text-emerald-500" />
                                                <span>Guardado</span>
                                            </>
                                        ) : (
                                            <>
                                                <Save className="size-3.5" />
                                                <span>Guardar cambios</span>
                                            </>
                                        )}
                                    </Button>
                                </div>

                                {/* Bento Grid de Configuración General */}
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                    {/* 1. Bento Card Hero: Identidad, Banner y Foto del Espacio de Trabajo */}
                                    <div className="col-span-12 rounded-xl border border-border bg-card overflow-hidden shadow-2xs">
                                        {/* Franja de Color con Difuminado Diagonal */}
                                        <div
                                            className="h-24 relative transition-all duration-500 ease-out px-5 py-3 flex items-start justify-between gap-3 overflow-hidden"
                                            style={{
                                                background: `linear-gradient(135deg, transparent 0%, ${currentPalette?.hex || "#3E8B76"} 100%)`,
                                            }}
                                        >
                                            {/* Badge: Tipo de Workspace */}
                                            <div className="relative z-10">
                                                {isInstitutional ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 backdrop-blur-xs border border-white/25 shadow-xs px-2.5 py-0.5 text-xs font-medium gap-1.5"
                                                    >
                                                        <Building2 className="size-3.5 text-primary" />
                                                        <span>Espacio Institucional</span>
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 backdrop-blur-xs border border-white/25 shadow-xs px-2.5 py-0.5 text-xs font-medium gap-1.5"
                                                    >
                                                        <User className="size-3.5 text-muted-foreground" />
                                                        <span>Espacio Personal</span>
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {/* Detalle inferior con Foto de Perfil / Logo interactivo */}
                                        <div className="px-5 py-4 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div className="flex items-center gap-4 min-w-0">
                                                {/* Contenedor de Avatar / Foto con hover para cambiar */}
                                                <div className="relative group size-14 rounded-xl border border-border/80 bg-white shadow-xs flex items-center justify-center overflow-hidden shrink-0 -mt-8 ring-4 ring-card z-10">
                                                    {wsLogoUrl ? (
                                                        <img
                                                            src={wsLogoUrl}
                                                            alt={activeWorkspace?.institutionName || wsName}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center bg-white text-zinc-900">
                                                            <WorkspaceIcon
                                                                iconId={wsIcon || activeWorkspace?.iconId || (isInstitutional ? "school" : "briefcase")}
                                                                size={26}
                                                            />
                                                        </div>
                                                    )}
                                                    {/* Overlay hover para subir/cambiar foto */}
                                                    <button
                                                        type="button"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                                                        title="Subir o cambiar foto"
                                                    >
                                                        <Camera className="size-4" />
                                                        <span className="text-[9px] font-medium">Cambiar</span>
                                                    </button>
                                                </div>

                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleLogoUpload}
                                                />

                                                <div className="min-w-0 space-y-0.5">
                                                    <h3 className="text-base font-semibold tracking-tight text-foreground truncate">
                                                        {isInstitutional
                                                            ? (activeWorkspace?.institutionName || activeWorkspace?.name || "Colegio")
                                                            : wsName}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground font-medium truncate">
                                                        {isInstitutional
                                                            ? `${activeWorkspace?.name || "Espacio Institucional"}`
                                                            : "Espacio de trabajo personal"}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Acciones de Foto de Perfil / Logo */}
                                            <div className="flex items-center gap-2 self-start sm:self-center">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="text-xs h-7 gap-1.5 border-border bg-background hover:bg-muted/50 text-muted-foreground hover:text-foreground font-medium"
                                                >
                                                    <Upload className="size-3" />
                                                    <span>{wsLogoUrl ? "Cambiar foto" : "Subir foto"}</span>
                                                </Button>
                                                {wsLogoUrl && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="xs"
                                                        onClick={handleRemoveLogo}
                                                        className="text-xs h-7 text-muted-foreground hover:text-destructive px-2"
                                                        title="Eliminar foto personalizada"
                                                    >
                                                        <X className="size-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* 2. Bento Card: Información Principal */}
                                    <div className="col-span-12 md:col-span-7 rounded-xl border border-border bg-card p-5 space-y-4 shadow-2xs">
                                        <div className="flex items-center justify-between pb-1 border-b border-border/50">
                                            <div className="space-y-0.5">
                                                <h4 className="text-sm font-medium text-foreground">Información del espacio de trabajo</h4>
                                                <p className="text-xs text-muted-foreground">Define el nombre y propósito pedagógico</p>
                                            </div>
                                            {updateMutation.isPending ? (
                                                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md font-medium">
                                                    <Loader2 className="size-3 animate-spin text-primary" />
                                                    <span>Guardando...</span>
                                                </span>
                                            ) : isSaved ? (
                                                <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md font-medium">
                                                    <Check className="size-3" />
                                                    <span>Guardado</span>
                                                </span>
                                            ) : isDirty ? (
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    onClick={handleSaveGeneral}
                                                    className="text-xs h-7 gap-1.5"
                                                >
                                                    <Save className="size-3" />
                                                    <span>Guardar</span>
                                                </Button>
                                            ) : null}
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-foreground">Nombre del espacio de trabajo</label>
                                            <Input
                                                value={wsName}
                                                onChange={(e) => setWsName(e.target.value)}
                                                placeholder="Ej. Mi espacio docente, Planeación 2026, Matemáticas"
                                                className=""
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                El nombre con el que se identifica este espacio en la barra lateral y en los reportes.
                                            </p>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-foreground">Descripción</label>
                                            <textarea
                                                value={wsDesc}
                                                onChange={(e) => setWsDesc(e.target.value)}
                                                rows={3}
                                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground resize-none"
                                                placeholder="Describe el propósito o alcance de este espacio de trabajo..."
                                            />
                                        </div>
                                    </div>

                                    {/* 3. Bento Card: Estado y Registro */}
                                    <div className="col-span-12 md:col-span-5 rounded-xl border border-border bg-card p-5 space-y-4 shadow-2xs flex flex-col justify-between">
                                        <div className="space-y-4">
                                            <div className="pb-1 border-b border-border/50">
                                                <h4 className="text-sm font-medium text-foreground">Estado y registro</h4>
                                                <p className="text-xs text-muted-foreground">Disponibilidad del espacio</p>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-medium text-foreground">Estado operativo</label>
                                                <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-lg border border-border/40">
                                                    <button
                                                        type="button"
                                                        onClick={() => setWsStatus("activa")}
                                                        className={`flex-1 py-1.5 px-3 text-xs rounded-md font-medium transition-all text-center ${wsStatus === "activa"
                                                            ? "bg-background shadow-xs text-foreground font-semibold"
                                                            : "text-muted-foreground hover:text-foreground"
                                                            }`}
                                                    >
                                                        <span className="inline-block size-1.5 rounded-full bg-emerald-500 mr-1.5 align-middle" />
                                                        Activo
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setWsStatus("archivada")}
                                                        className={`flex-1 py-1.5 px-3 text-xs rounded-md font-medium transition-all text-center ${wsStatus === "archivada"
                                                            ? "bg-background shadow-xs text-foreground font-semibold"
                                                            : "text-muted-foreground hover:text-foreground"
                                                            }`}
                                                    >
                                                        <span className="inline-block size-1.5 rounded-full bg-amber-500 mr-1.5 align-middle" />
                                                        Archivado
                                                    </button>
                                                </div>
                                            </div>

                                            <Separator />

                                            <div className="space-y-2 text-xs">
                                                <div className="flex items-center justify-between py-0.5">
                                                    <span className="text-muted-foreground">Tipo</span>
                                                    <span className="font-medium text-foreground">
                                                        {isInstitutional ? "Institucional" : "Personal"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between py-0.5">
                                                    <span className="text-muted-foreground">Creado</span>
                                                    <span className="text-muted-foreground font-medium">
                                                        {activeWorkspace?.createdAtUtc
                                                            ? new Date(activeWorkspace.createdAtUtc).toLocaleDateString("es-ES", {
                                                                day: "numeric",
                                                                month: "long",
                                                                year: "numeric",
                                                            })
                                                            : "—"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between py-0.5">
                                                    <span className="text-muted-foreground">Identificador</span>
                                                    <span className="font-mono text-xs text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                                                        {activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId || "—"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 4. Bento Card: Color identificador */}
                                    <div className="col-span-12 md:col-span-6 rounded-xl border border-border bg-card p-5 space-y-3.5 shadow-2xs">
                                        <div className="flex items-center justify-between pb-1 border-b border-border/50">
                                            <div className="space-y-0.5">
                                                <h4 className="text-sm font-medium text-foreground">Color identificador</h4>
                                                <p className="text-xs text-muted-foreground">Tono visual para cabeceras y acentos</p>
                                            </div>
                                            <span
                                                className="size-3.5 rounded-full border border-black/10 shrink-0"
                                                style={{ backgroundColor: currentPalette?.hex }}
                                                title={currentPalette?.name}
                                            />
                                        </div>

                                        <div className="grid grid-cols-6 gap-2.5 pt-1">
                                            {lenioPalette.map((item) => {
                                                const isSelected = wsPalette === item.id
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => handlePaletteSelect(item.id)}
                                                        className={`size-8 rounded-full border flex items-center justify-center transition-all ${isSelected
                                                            ? "ring-2 ring-foreground ring-offset-2 scale-110 shadow-xs"
                                                            : "hover:scale-105 opacity-85 hover:opacity-100"
                                                            }`}
                                                        style={{ backgroundColor: item.hex }}
                                                        title={item.name}
                                                    >
                                                        {isSelected && <Check className="size-3.5" style={{ color: item.text }} />}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Seleccionado: <span className="font-medium text-foreground">{currentPalette?.name}</span>
                                        </p>
                                    </div>

                                    {/* 5. Bento Card: Ícono del espacio de trabajo */}
                                    <div className="col-span-12 md:col-span-6 rounded-xl border border-border bg-card p-5 space-y-3.5 shadow-2xs">
                                        <div className="flex items-center justify-between pb-1 border-b border-border/50">
                                            <div className="space-y-0.5">
                                                <h4 className="text-sm font-medium text-foreground">Ícono del espacio de trabajo</h4>
                                                <p className="text-xs text-muted-foreground">Distintivo en la barra lateral y selector</p>
                                            </div>
                                            <div className="size-5 rounded-md bg-muted/60 flex items-center justify-center">
                                                <WorkspaceIcon iconId={wsIcon} size={14} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-6 gap-2 pt-1">
                                            {lenioIcons.map((item) => {
                                                const isSelected = wsIcon === item.id
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => handleIconSelect(item.id)}
                                                        className={`size-8 rounded-lg border flex items-center justify-center text-sm transition-all ${isSelected
                                                            ? "bg-muted border-foreground/30 ring-2 ring-foreground/15 scale-105"
                                                            : "hover:bg-muted/40 border-border/60"
                                                            }`}
                                                        title={item.label}
                                                    >
                                                        <WorkspaceIcon iconId={item.id} size={16} />
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Ícono actual: <span className="font-medium text-foreground">{lenioIcons.find(i => i.id === wsIcon)?.label || wsIcon}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 2. SECTION: PERFIL DOCENTE */}
                        {activeTab === "profile" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg tracking-tight text-foreground">Perfil docente</h2>
                                    <p className="text-xs text-muted-foreground">Contexto profesional que utiliza la IA de Lenio para ayudarte mejor</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="flex items-center gap-4">
                                        <div className="size-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl border-2 border-primary/20">
                                            {profName.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-base">{profName}</h3>
                                            <p className="text-xs text-muted-foreground">{profRole} • {profInstitution}</p>
                                            <Button size="xs" variant="outline" className="mt-2 text-xs">Cambiar foto de perfil</Button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Nombre completo</label>
                                            <Input value={profName} onChange={(e) => setProfName(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Cargo / Rol</label>
                                            <Input value={profRole} onChange={(e) => setProfRole(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Área principal</label>
                                            <Input value={profArea} onChange={(e) => setProfArea(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Institución (Opcional)</label>
                                            <Input value={profInstitution} onChange={(e) => setProfInstitution(e.target.value)} />
                                        </div>
                                        <div className="space-y-1.5 md:col-span-2">
                                            <label className="text-xs font-medium">Ciudad / Ubicación</label>
                                            <Input value={profCity} onChange={(e) => setProfCity(e.target.value)} />
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Contexto Inteligente para IA */}
                                    <div className="space-y-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 p-4 rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="size-5 text-emerald-600" />
                                            <h4 className="text-sm text-emerald-900 dark:text-emerald-300">Contexto Docente para los Agentes de Lenio</h4>
                                        </div>
                                        <p className="text-xs text-emerald-800/80 dark:text-emerald-400">
                                            Configurar este contexto permite que la IA prepare evaluaciones, talleres y mallas adaptados automáticamente a tus materias y país sin tener que explicárselo cada vez.
                                        </p>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                            <div className="space-y-2">
                                                <label className="text-xs font-medium text-foreground">Áreas / Asignaturas que enseño</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {profSubjects.map((sub, idx) => (
                                                        <Badge key={idx} variant="secondary" className="gap-1 text-xs py-1">
                                                            {sub}
                                                            <button
                                                                type="button"
                                                                onClick={() => setProfSubjects(profSubjects.filter((_, i) => i !== idx))}
                                                                className="hover:text-destructive"
                                                            >
                                                                ×
                                                            </button>
                                                        </Badge>
                                                    ))}
                                                </div>
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Agregar asignatura..."
                                                        value={newSubject}
                                                        onChange={(e) => setNewSubject(e.target.value)}
                                                        className="bg-background"
                                                    />
                                                    <Button
                                                        size="xs"
                                                        onClick={() => {
                                                            if (newSubject.trim()) {
                                                                setProfSubjects([...profSubjects, newSubject.trim()])
                                                                setNewSubject("")
                                                            }
                                                        }}
                                                    >
                                                        <Plus size={14} />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-medium text-foreground">Grados a cargo</label>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {profGrades.map((g, idx) => (
                                                        <Badge key={idx} variant="outline" className="bg-white dark:bg-slate-900 text-xs py-1">
                                                            Grado {g}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-medium text-foreground">Contexto educativo</label>
                                                <Select value={profContextEdu} onValueChange={setProfContextEdu}>
                                                    <SelectTrigger className="bg-background">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Educación básica primaria">Educación básica primaria</SelectItem>
                                                        <SelectItem value="Educación básica secundaria y media">Educación básica secundaria y media</SelectItem>
                                                        <SelectItem value="Educación media técnica">Educación media técnica</SelectItem>
                                                        <SelectItem value="Educación superior / Universitaria">Educación superior / Universitaria</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-medium text-foreground">País</label>
                                                <Select value={profCountry} onValueChange={setProfCountry}>
                                                    <SelectTrigger className="bg-background">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Colombia">Colombia</SelectItem>
                                                        <SelectItem value="México">México</SelectItem>
                                                        <SelectItem value="Chile">Chile</SelectItem>
                                                        <SelectItem value="Argentina">Argentina</SelectItem>
                                                        <SelectItem value="España">España</SelectItem>
                                                        <SelectItem value="Perú">Perú</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 3. SECTION: PREFERENCIAS ACADÉMICAS */}
                        {activeTab === "academic" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg tracking-tight text-foreground">Preferencias académicas</h2>
                                    <p className="text-xs text-muted-foreground">Reglas del sistema educativo, escala de notas y periodos lectivos</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Sistema educativo</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">País del sistema</label>
                                            <Input value="Colombia" readOnly className="bg-muted/40" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Sistema normativo</label>
                                            <Input value="Estándares MEN (Ministerio de Educación)" readOnly className="bg-muted/40" />
                                        </div>
                                    </div>

                                    <Separator />

                                    <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Configuración de evaluación</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Escala de calificación</label>
                                            <Select value={gradingScale} onValueChange={setGradingScale}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="1.0 - 5.0">1.0 a 5.0 (Numérica Colombia)</SelectItem>
                                                    <SelectItem value="0 - 10">0 a 10 (Numérica México/España)</SelectItem>
                                                    <SelectItem value="0 - 100">0 a 100 (Porcentual)</SelectItem>
                                                    <SelectItem value="CUALITATIVA">Cualitativa (Desempeños)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Nota aprobatoria mínima</label>
                                            <Input value={passingGrade} onChange={(e) => setPassingGrade(e.target.value)} className="" />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Número de decimales</label>
                                            <Select value={decimals} onValueChange={setDecimals}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="0">Sin decimales (ej. 4)</SelectItem>
                                                    <SelectItem value="1">1 decimal (ej. 3.5)</SelectItem>
                                                    <SelectItem value="2">2 decimales (ej. 3.75)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Método de redondeo</label>
                                            <Select value={roundingMethod} onValueChange={setRoundingMethod}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="estandar">Redondeo estándar (≥ 0.05 sube)</SelectItem>
                                                    <SelectItem value="truncamiento">Truncamiento exacto</SelectItem>
                                                    <SelectItem value="arriba">Redondeo siempre hacia arriba</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <Separator />

                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Periodos lectivos</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Año escolar activo</label>
                                            <Input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Número de periodos</label>
                                            <Select value={periodCount} onValueChange={setPeriodCount}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="2">2 Semestres</SelectItem>
                                                    <SelectItem value="3">3 Trimestres</SelectItem>
                                                    <SelectItem value="4">4 Periodos escolares</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SECTION: DOCUMENTOS (NUMERACIÓN, VERSIONADO, IDENTIFICACIÓN, QR) */}
                        {activeTab === "documents" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <WorkspaceDocumentSettingsView />
                            </div>
                        )}

                        {/* SECTION: CALENDARIO DE CLASES (HORARIO POR DEFECTO Y DÍAS SIN CLASE) */}
                        {activeTab === "class-calendar" && <ClassCalendarSettingsView />}

                        {/* 4. SECTION: AGENDA */}
                        {activeTab === "agenda" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">4. Agenda</h2>
                                    <p className="text-sm text-muted-foreground">Preferencias del calendario personal del workspace</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Vista predeterminada</label>
                                            <Select value={defaultAgendaView} onValueChange={setDefaultAgendaView}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="dia">Vista por Día</SelectItem>
                                                    <SelectItem value="semana">Vista por Semana</SelectItem>
                                                    <SelectItem value="mes">Vista por Mes</SelectItem>
                                                    <SelectItem value="agenda">Lista / Agenda</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Intervalo de tiempo</label>
                                            <Select defaultValue="30">
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="15">15 minutos</SelectItem>
                                                    <SelectItem value="30">30 minutos</SelectItem>
                                                    <SelectItem value="60">60 minutos</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Hora de inicio del día</label>
                                            <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="" />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Hora de finalización</label>
                                            <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="" />
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="space-y-3">
                                        <label className="text-xs font-medium">Días laborales</label>
                                        <div className="flex flex-wrap gap-2">
                                            {Object.entries(workingDays).map(([day, active]) => (
                                                <button
                                                    key={day}
                                                    type="button"
                                                    onClick={() => setWorkingDays({ ...workingDays, [day]: !active })}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 text-muted-foreground"}`}
                                                >
                                                    {day}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 5. SECTION: NOTIFICACIONES */}
                        {activeTab === "notifications" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">5. Notificaciones</h2>
                                    <p className="text-sm text-muted-foreground">Alertas dentro de Lenio y resúmenes al correo electrónico</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Dentro de Lenio</h3>
                                    <div className="space-y-4">
                                        {[
                                            { label: "Actividad nueva en clases", desc: "Cuando hay actualizaciones en tus clases registradas" },
                                            { label: "Comentarios y sugerencias de la IA", desc: "Sugerencias proactivas de evaluaciones y guías" },
                                            { label: "Menciones y comparticiones", desc: "Cuando otros docentes comparten formatos o recursos" },
                                            { label: "Recordatorios de agenda", desc: "Alertas previas a clases o reuniones agendadas" },
                                        ].map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium">{item.label}</p>
                                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                                </div>
                                                <Switch defaultChecked />
                                            </div>
                                        ))}
                                    </div>

                                    <Separator />

                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Correo electrónico</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">Resumen diario pedagógico</p>
                                                <p className="text-xs text-muted-foreground">Recibe cada mañana tus clases del día y pendientes</p>
                                            </div>
                                            <Switch defaultChecked />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">Resumen semanal de avance</p>
                                                <p className="text-xs text-muted-foreground">Reporte semanal de planeación y actividades</p>
                                            </div>
                                            <Switch defaultChecked />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 6. SECTION: IA */}
                        {activeTab === "ai" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">6. Inteligencia Artificial & Contexto</h2>
                                    <p className="text-sm text-muted-foreground">Personaliza el modelo pedagógico, nivel de creatividad y prioridades de la IA</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Modelo preferido</label>
                                            <Select value={aiModel} onValueChange={setAiModel}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="lenio-edu-pro">Lenio AI Edu (Optimizado para educación)</SelectItem>
                                                    <SelectItem value="gemini-flash">Gemini 1.5 Flash (Ultra rápido)</SelectItem>
                                                    <SelectItem value="claude-sonnet">Claude 3.5 Sonnet (Rigor pedagógico)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Nivel de creatividad</label>
                                            <Select value={aiCreativity} onValueChange={setAiCreativity}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="conservador">Conservador (Strict & Formal)</SelectItem>
                                                    <SelectItem value="equilibrado">Equilibrado (Recomendado)</SelectItem>
                                                    <SelectItem value="creativo">Creativo (Didácticas innovadoras)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="space-y-3">
                                        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Prioridades pedagógicas para la IA</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {[
                                                { key: "pedagogia", label: "Prioritizar pedagogía y didáctica" },
                                                { key: "claridad", label: "Prioritizar claridad en explicaciones" },
                                                { key: "creatividad", label: "Prioritizar creatividad en dinámicas" },
                                                { key: "rigor", label: "Prioritizar rigor académico" },
                                                { key: "profesional", label: "Usar lenguaje profesional formal" },
                                                { key: "adaptarNivel", label: "Adaptar explicaciones al nivel del estudiante" },
                                            ].map((item) => (
                                                <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg border bg-slate-50/50 dark:bg-slate-800/40 text-xs font-medium cursor-pointer hover:bg-slate-100">
                                                    <input
                                                        type="checkbox"
                                                        checked={aiPedagogyPriorities[item.key as keyof typeof aiPedagogyPriorities]}
                                                        onChange={(e) => setAiPedagogyPriorities({ ...aiPedagogyPriorities, [item.key]: e.target.checked })}
                                                        className="rounded text-primary focus:ring-primary"
                                                    />
                                                    {item.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between pt-2">
                                        <div>
                                            <p className="text-sm font-medium">Sugerencias automáticas proactivas</p>
                                            <p className="text-xs text-muted-foreground">Permitir que Lenio sugiera plantillas al detectar nuevos temas</p>
                                        </div>
                                        <Switch checked={aiAutoSuggestions} onCheckedChange={setAiAutoSuggestions} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 7. SECTION: AGENTES */}
                        {activeTab === "agents" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold tracking-tight">7. Agentes virtuales</h2>
                                        <p className="text-sm text-muted-foreground">Mis asistentes especializados configurados para este espacio</p>
                                    </div>
                                    <Button size="xs" className="gap-1">
                                        <Plus size={14} /> Crear agente
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { title: "Asistente de Planeación", desc: "Diseña mallas curriculares y secuencias didácticas", icon: "📐", active: true },
                                        { title: "Creador de Actividades", desc: "Genera talleres, guías y ejercicios adaptados", icon: "📝", active: true },
                                        { title: "Analizador de Evaluaciones", desc: "Diagnóstica fortalezas y rúbricas de calificación", icon: "📊", active: true },
                                        { title: "Asistente Matemático", desc: "Resuelve problemas y formatea fórmulas en LaTeX", icon: "🧮", active: true },
                                    ].map((agent, idx) => (
                                        <div key={idx} className="bg-card border border-border rounded-lg p-4 flex items-start gap-3 shadow-2xs">
                                            <span className="text-2xl">{agent.icon}</span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-sm font-bold truncate">{agent.title}</h4>
                                                    <Badge variant="secondary" className="text-xs">Activo</Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-1">{agent.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 8. SECTION: REPOSITORIO */}
                        {activeTab === "repository" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">8. Repositorio</h2>
                                    <p className="text-sm text-muted-foreground">Preferencia de vista, versionado y organización inteligente de recursos</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Vista predeterminada</label>
                                            <Select value={repoDefaultView} onValueChange={setRepoDefaultView}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="grid">Vista por Cuadrícula</SelectItem>
                                                    <SelectItem value="list">Vista en Lista</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Orden predeterminado</label>
                                            <Select defaultValue="name-asc">
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="name-asc">Nombre (A-Z)</SelectItem>
                                                    <SelectItem value="date-desc">Fecha de modificación</SelectItem>
                                                    <SelectItem value="size-desc">Tamaño de archivo</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">☑ Sugerir carpetas automáticamente al subir recursos</p>
                                                <p className="text-xs text-muted-foreground">La IA analizará el contenido para ubicarlo en la carpeta correspondiente</p>
                                            </div>
                                            <Switch checked={repoAutoFolders} onCheckedChange={setRepoAutoFolders} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">☑ Sugerir etiquetas conceptuales por asignatura</p>
                                                <p className="text-xs text-muted-foreground">Indexación automática para búsqueda rápida</p>
                                            </div>
                                            <Switch checked={repoSuggestTags} onCheckedChange={setRepoSuggestTags} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 9. SECTION: CLASES */}
                        {activeTab === "classes" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">9. Clases</h2>
                                    <p className="text-sm text-muted-foreground">Parámetros por defecto heredados por cada nueva clase creada</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Duración estándar de sesión</label>
                                            <Select defaultValue="45">
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="45">45 minutos</SelectItem>
                                                    <SelectItem value="60">60 minutos</SelectItem>
                                                    <SelectItem value="90">90 minutos (Bloque doble)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium">Estimado de estudiantes</label>
                                            <Input defaultValue="30" type="number" className="" />
                                        </div>
                                    </div>

                                    <Separator />

                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Categorías de Evaluación Predeterminadas</h3>
                                    <div className="space-y-2">
                                        {[
                                            { cat: "Exámenes y Pruebas", pct: "40%" },
                                            { cat: "Talleres y Guías de Clase", pct: "30%" },
                                            { cat: "Proyectos y Laboratorios", pct: "20%" },
                                            { cat: "Participación y Autoevaluación", pct: "10%" },
                                        ].map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg border bg-slate-50/50 dark:bg-slate-800/40 text-xs">
                                                <span className="font-medium">{item.cat}</span>
                                                <Badge variant="outline">{item.pct}</Badge>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 10. SECTION: APARIENCIA */}
                        {activeTab === "appearance" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">10. Apariencia del Workspace</h2>
                                    <p className="text-sm text-muted-foreground">Personaliza el color, ícono e imagen del espacio compartido</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="p-4 rounded-xl border bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/60 text-xs text-amber-900 dark:text-amber-300">
                                        ℹ️ <strong>Nota sobre las preferencias visuales:</strong> El color e ícono configurados aquí son exclusivos de este Workspace. Las opciones personales como Modo Oscuro o Tamaño de fuente se gestionan en tu <strong>Configuración de Cuenta</strong>.
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-sm font-medium">Color del workspace</label>
                                        <div className="grid grid-cols-6 gap-3">
                                            {lenioPalette.map((p) => (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => setWsPalette(p.id)}
                                                    className={`h-10 rounded-lg border-2 flex items-center justify-center font-medium text-xs transition-transform ${wsPalette === p.id ? "scale-105 border-primary ring-2 ring-primary/30" : "hover:scale-102"}`}
                                                    style={{ backgroundColor: p.hex, color: p.text }}
                                                >
                                                    {p.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 11. SECTION: INTEGRACIONES */}
                        {activeTab === "integrations" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">11. Integraciones externas</h2>
                                    <p className="text-sm text-muted-foreground">Conecta calendarios y almacenamiento externo pertenecientes a este workspace</p>
                                </div>

                                <div className="space-y-3">
                                    {[
                                        { name: "Google Calendar", desc: "Sincroniza agenda de clases y recordatorios", status: "Conectado", icon: "📅" },
                                        { name: "Google Drive", desc: "Acceso directo a recursos y carpetas docentes", status: "Conectado", icon: "📁" },
                                        { name: "Microsoft Outlook Calendar", desc: "Sincronización institucional Microsoft 365", status: "Desconectado", icon: "📧" },
                                        { name: "Google Classroom", desc: "Importación de estudiantes y actividades", status: "Conectado", icon: "🎓" },
                                    ].map((item, idx) => (
                                        <div key={idx} className="bg-card border border-border rounded-lg p-4 flex items-center justify-between shadow-2xs">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{item.icon}</span>
                                                <div>
                                                    <h4 className="text-sm font-semibold">{item.name}</h4>
                                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Badge variant={item.status === "Conectado" ? "default" : "secondary"}>
                                                    {item.status}
                                                </Badge>
                                                <Button size="xs" variant="outline">
                                                    {item.status === "Conectado" ? "Configurar" : "Conectar"}
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 12. SECTION: IMPORTACIÓN Y EXPORTACIÓN */}
                        {activeTab === "import_export" && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight">12. Importación y Exportación</h2>
                                    <p className="text-sm text-muted-foreground">Mantén el control total y respalda la información de tu workspace</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-card border border-border rounded-lg p-6 space-y-4 shadow-2xs">
                                        <h3 className="text-base font-bold flex items-center gap-2">
                                            <Download className="size-5 text-primary" /> Exportar Workspace
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Descarga un respaldo completo con tus clases, estudiantes, actividades, formatos y archivos del repositorio.
                                        </p>
                                        <Button className="w-full text-xs gap-2">
                                            <Download size={15} /> Exportar todo mi workspace (.json / .zip)
                                        </Button>
                                    </div>

                                    <div className="bg-card border border-border rounded-lg p-6 space-y-4 shadow-2xs">
                                        <h3 className="text-base font-bold flex items-center gap-2">
                                            <UploadCloud className="size-5 text-primary" /> Importar Datos
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Carga listados de estudiantes (Excel / CSV) o copias de seguridad de otros workspaces.
                                        </p>
                                        <div className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                            <p className="text-xs font-medium">Arrastra tus archivos aquí o haz clic para explorar</p>
                                            <p className="text-[10px] text-muted-foreground mt-1">Soporta .csv, .xlsx, .zip</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 13. SECTION: PRIVACIDAD */}
                        {activeTab === "privacy" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg tracking-tight text-foreground">Privacidad y Datos</h2>
                                    <p className="text-xs text-muted-foreground">Control sobre el uso de la información e inteligencia artificial en tu workspace</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 space-y-6 shadow-2xs">
                                    <div className="flex items-center justify-between p-4 rounded-xl border bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/60">
                                        <div>
                                            <p className="text-sm text-emerald-900 dark:text-emerald-300">
                                                Permitir que la IA utilice información de este workspace
                                            </p>
                                            <p className="text-xs text-emerald-800/80 dark:text-emerald-400 mt-1">
                                                🔒 La IA solo utilizará esta información para proporcionar funciones dentro de Lenio. Tus datos nunca serán utilizados para entrenar modelos públicos.
                                            </p>
                                        </div>
                                        <Switch checked={allowAiWorkspaceData} onCheckedChange={setAllowAiWorkspaceData} />
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm">Protección reforzada de datos de estudiantes</p>
                                                <p className="text-xs text-muted-foreground">Anonimizar nombres de estudiantes en peticiones a modelos externos</p>
                                            </div>
                                            <Switch checked={studentDataProtection} onCheckedChange={setStudentDataProtection} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 14. SECTION: ACTIVIDAD */}
                        {activeTab === "activity" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg tracking-tight text-foreground">Historial de Actividad</h2>
                                    <p className="text-xs text-muted-foreground">Registro cronológico de cambios y acciones realizadas en el workspace</p>
                                </div>

                                <div className="bg-card border border-border rounded-lg p-6 shadow-2xs space-y-4">
                                    {[
                                        { time: "Hoy, 8:32 p. m.", action: 'Creaste "Planeación 7° — Proporcionalidad"' },
                                        { time: "Hoy, 5:15 p. m.", action: "Modificaste la configuración de evaluación académica" },
                                        { time: "Ayer, 4:20 p. m.", action: "El Agente de Planeación generó 3 secuencias didácticas" },
                                        { time: "Ayer, 10:00 a. m.", action: 'Subiste "Rúbrica proyecto final.xlsx" al Repositorio' },
                                        { time: "Hace 3 días", action: 'Cambiaste el color del workspace a "Salvia"' },
                                    ].map((item, idx) => (
                                        <div key={idx} className="flex items-start gap-3 text-xs border-b last:border-b-0 pb-3 last:pb-0">
                                            <div className="size-2 rounded-full bg-primary mt-1.5 shrink-0" />
                                            <div>
                                                <p className="text-xs text-foreground">{item.action}</p>
                                                <p className="text-xs text-muted-foreground">{item.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 15. SECTION: ZONA PELIGROSA */}
                        {activeTab === "danger" && (
                            <div className="space-y-5 animate-in fade-in-50">
                                <div className="space-y-0.5">
                                    <h2 className="text-lg tracking-tight text-red-600">Zona peligrosa</h2>
                                    <p className="text-xs text-muted-foreground">Acciones irreversibles sobre este workspace</p>
                                </div>

                                <div className="border border-red-200 dark:border-red-900/60 bg-red-50/30 dark:bg-red-950/20 rounded-xl p-6 space-y-6 shadow-2xs">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm text-slate-900 dark:text-slate-100">Archivar workspace</p>
                                            <p className="text-xs text-muted-foreground">Oculta este workspace sin eliminar sus datos. Podrás restaurarlo en cualquier momento.</p>
                                        </div>
                                        <Button variant="outline" size="sm" className="text-amber-600 border-amber-300 hover:bg-amber-50">
                                            <Archive size={14} className="mr-1" /> Archivar
                                        </Button>
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm text-red-600">Eliminar workspace permanentemente</p>
                                            <p className="text-xs text-muted-foreground">Esta acción eliminará de forma irreversible todas las clases, formatos y documentos vinculados.</p>
                                        </div>
                                        <Button variant="destructive" size="sm">
                                            <Trash2 size={14} className="mr-1" /> Eliminar workspace
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SECCIONES TRASLADADAS A CONFIGURACIÓN ACADÉMICA */}
                        {[
                            "students", "grades", "workload", "schedule", "grading-scale",
                            "members", "teams", "seats", "institution"
                        ].includes(activeTab) && (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div className="border border-border bg-card rounded-xl p-8 text-center max-w-md mx-auto space-y-4">
                                    <h3 className="text-base font-semibold text-foreground">Configuración Académica</h3>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Esta sección ahora forma parte del módulo oficial de Configuración Académica en el menú principal.
                                    </p>
                                    <Button
                                        size="sm"
                                        onClick={() => router.push(nanoId ? `/w/${nanoId}/academic/${activeTab}` : "/")}
                                        className="text-xs"
                                    >
                                        Ir al módulo académico
                                    </Button>
                                </div>
                            </div>
                        )}

            </div>
        </div>
    )
}
