"use client"

import React, { useState, useEffect, useRef } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Badge } from "@workspace/ui/components/badge"
import { Checkbox } from "@workspace/ui/components/checkbox"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from "@workspace/ui/components/collapsible"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Building2,
    User,
    Upload,
    X,
    Check,
    Loader2,
    Save,
    ChevronDown,
    Sun,
    Moon,
    Monitor,
    Globe2,
    Mail,
    Shield,
    MapPin,
    Phone,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Workspace } from "@/types/workspace"
import { lenioPalette } from "@/lib/palette"
import { lenioIcons } from "@/lib/icons"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useUpdateWorkspace } from "@/hooks/workspace/use-update-workspace"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"
import { InstitutionalCompletionWidget } from "./institutional-completion-widget"

const COLOMBIAN_DEPARTMENTS = [
    "Amazonas",
    "Antioquia",
    "Arauca",
    "Atlántico",
    "Bogotá D.C.",
    "Bolívar",
    "Boyacá",
    "Caldas",
    "Caquetá",
    "Casanare",
    "Cauca",
    "Cesar",
    "Chocó",
    "Córdoba",
    "Cundinamarca",
    "Guainía",
    "Guaviare",
    "Huila",
    "La Guajira",
    "Magdalena",
    "Meta",
    "Nariño",
    "Norte de Santander",
    "Putumayo",
    "Quindío",
    "Risaralda",
    "San Andrés y Providencia",
    "Santander",
    "Sucre",
    "Tolima",
    "Valle del Cauca",
    "Vaupés",
    "Vichada",
]

const EDUCATIONAL_LEVELS = [
    { id: "preschool", label: "Preescolar", description: "Grados párvulos, jardín y transición" },
    { id: "primary", label: "Básica Primaria", description: "Grados 1° a 5°" },
    { id: "secondary", label: "Básica Secundaria", description: "Grados 6° a 9°" },
    { id: "middle", label: "Media", description: "Grados 10° y 11° académica o técnica" },
]

const INSTITUTION_TYPES = [
    "Colegio Privado",
    "Colegio Oficial / Público",
    "Centro Educativo",
    "Instituto Técnico",
    "Institución de Educación Superior",
    "Otro",
]

const SCHEDULE_OPTIONS = [
    "Jornada Única",
    "Jornada Mañana",
    "Jornada Tarde",
    "Jornada Completa",
    "Jornada Nocturna",
    "Fin de Semana / Sabatina",
]

const CALENDAR_OPTIONS = [
    { value: "A", label: "Calendario A (Febrero a Noviembre)" },
    { value: "B", label: "Calendario B (Septiembre a Junio)" },
]

function resizeImageFile(file: File, maxDimension = 360, quality = 0.85): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
            const img = new Image()
            img.onload = () => {
                let { width, height } = img
                if (width > maxDimension || height > maxDimension) {
                    if (width > height) {
                        height = Math.round((height * maxDimension) / width)
                        width = maxDimension
                    } else {
                        width = Math.round((width * maxDimension) / height)
                        height = maxDimension
                    }
                }
                const canvas = document.createElement("canvas")
                canvas.width = width
                canvas.height = height
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    resolve(e.target?.result as string)
                    return
                }
                ctx.drawImage(img, 0, 0, width, height)
                const dataUrl = canvas.toDataURL("image/webp", quality)
                resolve(dataUrl)
            }
            img.onerror = reject
            img.src = e.target?.result as string
        }
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}

interface InstitutionalInfoTabProps {
    activeWorkspace: Workspace | null
    updateWorkspaceInStore?: (ws: Workspace) => void
    wsId: string
}

export function InstitutionalInfoTab({
    activeWorkspace,
    updateWorkspaceInStore,
    wsId,
}: InstitutionalInfoTabProps) {
    const updateMutation = useUpdateWorkspace()
    const { theme, setTheme } = useTheme()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const wsTypeStr = String(activeWorkspace?.type ?? "institutional").toLowerCase()
    const isInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (activeWorkspace?.type as unknown) === 2
    const targetWsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || wsId

    // 1. Estados de Información General
    const [institutionName, setInstitutionName] = useState(activeWorkspace?.institutionName || activeWorkspace?.name || "")
    const [name, setName] = useState(activeWorkspace?.name || "")
    const [campus, setCampus] = useState(activeWorkspace?.campus || "")
    const [institutionType, setInstitutionType] = useState(activeWorkspace?.institutionType || "Colegio Privado")
    const [selectedLevels, setSelectedLevels] = useState<string[]>(() => {
        if (activeWorkspace?.educationalLevels && Array.isArray(activeWorkspace.educationalLevels)) {
            return activeWorkspace.educationalLevels
        }
        return ["preschool", "primary", "secondary", "middle"]
    })
    const [schedule, setSchedule] = useState(activeWorkspace?.schedule || "Jornada Única")
    const [daneCode, setDaneCode] = useState(activeWorkspace?.daneCode || "")
    const [nit, setNit] = useState(activeWorkspace?.nit || "")
    const [calendar, setCalendar] = useState(activeWorkspace?.calendar || "A")
    const [country, setCountry] = useState(activeWorkspace?.country || "Colombia")
    const [department, setDepartment] = useState(activeWorkspace?.department || "")
    const [city, setCity] = useState(activeWorkspace?.city || "")
    const [address, setAddress] = useState(activeWorkspace?.address || "")
    const [contactName, setContactName] = useState(activeWorkspace?.contactName || "")
    const [contactEmail, setContactEmail] = useState(activeWorkspace?.contactEmail || "")
    const [contactPhone, setContactPhone] = useState(activeWorkspace?.contactPhone || "")
    const [website, setWebsite] = useState(activeWorkspace?.website || "")
    const [description, setDescription] = useState(activeWorkspace?.description || "")
    const [logoUrl, setLogoUrl] = useState<string | null>(activeWorkspace?.logoUrl ?? null)

    // 2. Estados de Personalización
    const [paletteId, setPaletteId] = useState(activeWorkspace?.paletteId || "sage")
    const [iconId, setIconId] = useState(activeWorkspace?.iconId || "emoji-school")

    // Estados de confirmación de guardado
    const [isGeneralSaved, setIsGeneralSaved] = useState(false)
    const [isPersonalizationSaved, setIsPersonalizationSaved] = useState(false)

    // Estados de apertura de collapsibles (solo Datos e Identificación abierto por defecto)
    const [openIdentification, setOpenIdentification] = useState(true)
    const [openLocation, setOpenLocation] = useState(false)
    const [openContact, setOpenContact] = useState(false)

    // Sincronizar estado cuando el activeWorkspace cargue o cambie
    useEffect(() => {
        if (activeWorkspace) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincronización oficial del formulario con el workspace activo
            setInstitutionName(activeWorkspace.institutionName || activeWorkspace.name || "")
            setName(activeWorkspace.name || "")
            setCampus(activeWorkspace.campus || "")
            setInstitutionType(activeWorkspace.institutionType || "Colegio Privado")
            if (activeWorkspace.educationalLevels && Array.isArray(activeWorkspace.educationalLevels)) {
                setSelectedLevels(activeWorkspace.educationalLevels)
            }
            setSchedule(activeWorkspace.schedule || "Jornada Única")
            setDaneCode(activeWorkspace.daneCode || "")
            setNit(activeWorkspace.nit || "")
            setCalendar(activeWorkspace.calendar || "A")
            setCountry(activeWorkspace.country || "Colombia")
            setDepartment(activeWorkspace.department || "")
            setCity(activeWorkspace.city || "")
            setAddress(activeWorkspace.address || "")
            setContactName(activeWorkspace.contactName || "")
            setContactEmail(activeWorkspace.contactEmail || "")
            setContactPhone(activeWorkspace.contactPhone || "")
            setWebsite(activeWorkspace.website || "")
            setDescription(activeWorkspace.description || "")
            setLogoUrl(activeWorkspace.logoUrl ?? null)
            setPaletteId(activeWorkspace.paletteId || "sage")
            setIconId(activeWorkspace.iconId || "emoji-school")
        }
    }, [activeWorkspace])

    // Detección de cambios en Información General
    const isGeneralDirty =
        institutionName.trim() !== (activeWorkspace?.institutionName || activeWorkspace?.name || "").trim() ||
        name.trim() !== (activeWorkspace?.name || "").trim() ||
        campus.trim() !== (activeWorkspace?.campus || "").trim() ||
        institutionType !== (activeWorkspace?.institutionType || "Colegio Privado") ||
        JSON.stringify(selectedLevels) !== JSON.stringify(activeWorkspace?.educationalLevels || ["preschool", "primary", "secondary", "middle"]) ||
        schedule !== (activeWorkspace?.schedule || "Jornada Única") ||
        daneCode.trim() !== (activeWorkspace?.daneCode || "").trim() ||
        nit.trim() !== (activeWorkspace?.nit || "").trim() ||
        calendar !== (activeWorkspace?.calendar || "A") ||
        country.trim() !== (activeWorkspace?.country || "Colombia").trim() ||
        department.trim() !== (activeWorkspace?.department || "").trim() ||
        city.trim() !== (activeWorkspace?.city || "").trim() ||
        address.trim() !== (activeWorkspace?.address || "").trim() ||
        contactName.trim() !== (activeWorkspace?.contactName || "").trim() ||
        contactEmail.trim() !== (activeWorkspace?.contactEmail || "").trim() ||
        contactPhone.trim() !== (activeWorkspace?.contactPhone || "").trim() ||
        website.trim() !== (activeWorkspace?.website || "").trim() ||
        description.trim() !== (activeWorkspace?.description || "").trim() ||
        logoUrl !== (activeWorkspace?.logoUrl ?? null)

    // Detección de cambios en Personalización
    const isPersonalizationDirty =
        paletteId !== (activeWorkspace?.paletteId || "sage") ||
        iconId !== (activeWorkspace?.iconId || "emoji-school")

    // Subida y procesamiento de logo
    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            const dataUrl = await resizeImageFile(file, 360, 0.85)
            setLogoUrl(dataUrl)
        } catch {
            sileo.error({
                title: "Error al procesar imagen",
                description: "No se pudo cargar el archivo seleccionado.",
            })
        }
    }

    const handleRemoveLogo = () => {
        setLogoUrl(null)
    }

    // Toggle de nivel educativo
    const handleToggleLevel = (id: string) => {
        setSelectedLevels((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        )
    }

    // Guardar Información General
    const handleSaveGeneral = () => {
        if (!name.trim()) {
            sileo.error({
                title: "Campo requerido",
                description: "El nombre del espacio de trabajo es obligatorio.",
            })
            return
        }

        const payload = {
            name: name.trim(),
            institutionName: institutionName.trim() || name.trim(),
            campus: campus.trim() || null,
            institutionType,
            educationalLevels: selectedLevels,
            schedule,
            daneCode: daneCode.trim() || null,
            nit: nit.trim() || null,
            calendar,
            country: country.trim() || "Colombia",
            department: department.trim() || null,
            city: city.trim() || null,
            address: address.trim() || null,
            contactName: contactName.trim() || null,
            contactEmail: contactEmail.trim() || null,
            contactPhone: contactPhone.trim() || null,
            website: website.trim() || null,
            description: description.trim() || null,
            logoUrl: logoUrl,
            paletteId,
            iconId,
        }

        updateMutation.mutate(
            {
                publicId: targetWsId,
                payload,
            },
            {
                onSuccess: (updatedWs) => {
                    setIsGeneralSaved(true)
                    setTimeout(() => setIsGeneralSaved(false), 3000)
                    if (updateWorkspaceInStore && updatedWs) {
                        updateWorkspaceInStore(updatedWs)
                    }
                    sileo.success({
                        title: "Información institucional guardada",
                        description: "Los datos del establecimiento han sido actualizados con éxito.",
                    })
                },
            }
        )
    }

    // Guardar Personalización
    const handleSavePersonalization = () => {
        const payload = {
            name: name.trim() || activeWorkspace?.name || "Espacio Institucional",
            paletteId,
            iconId,
            logoUrl,
        }

        updateMutation.mutate(
            {
                publicId: targetWsId,
                payload,
            },
            {
                onSuccess: (updatedWs) => {
                    setIsPersonalizationSaved(true)
                    setTimeout(() => setIsPersonalizationSaved(false), 3000)
                    if (updateWorkspaceInStore && updatedWs) {
                        updateWorkspaceInStore(updatedWs)
                    }
                    sileo.success({
                        title: "Personalización actualizada",
                        description: "Se aplicaron el color e ícono del espacio de trabajo.",
                    })
                },
            }
        )
    }

    // Navegar y enfocar campo desde el indicador flotante de completitud
    const handleNavigateToField = (section: "identification" | "location" | "contact", elementId?: string) => {
        if (section === "identification") setOpenIdentification(true)
        if (section === "location") setOpenLocation(true)
        if (section === "contact") setOpenContact(true)

        if (elementId === "inst-logo-uploader") {
            fileInputRef.current?.click()
            return
        }

        setTimeout(() => {
            if (elementId) {
                const el = document.getElementById(elementId)
                if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" })
                    el.focus()
                }
            }
        }, 150)
    }

    const currentPalette = lenioPalette.find((p) => p.id === paletteId) ?? lenioPalette[0] ?? { id: "sage", hex: "#3E8B76", text: "#FFFFFF", name: "Salvia" }

    return (
        <div className="space-y-6">
            {/* HERO BANNER: Identidad y Marca Institucional */}
            <div className="rounded-lg border border-border bg-card overflow-hidden shadow-2xs">
                {/* Franja de Color con Difuminado Diagonal */}
                <div
                    className=" h-16 relative transition-all duration-500 ease-out px-5 py-3 flex items-start justify-between gap-3 overflow-hidden"
                    style={{
                        background: `linear-gradient(135deg, transparent 0%, ${currentPalette.hex} 100%)`,
                    }}
                >
                    <div className="relative z-10 w-full flex justify-end ">
                        {isInstitutional ? (
                            <Badge
                                variant="outline"
                                className="bg-background/90 text-foreground backdrop-blur-xs border border-border/80 shadow-xs px-2.5 py-0.5 text-xs font-medium gap-1.5"
                            >
                                <Building2 className="size-3.5 text-primary" />
                                <span>Espacio de trabajo Institucional</span>
                            </Badge>
                        ) : (
                            <Badge
                                variant="outline"
                                className="bg-background/90 text-foreground backdrop-blur-xs border border-border/80 shadow-xs px-2.5 py-0.5 text-xs font-medium gap-1.5"
                            >
                                <User className="size-3.5 text-muted-foreground" />
                                <span>Espacio de Trabajo Personal</span>
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Detalle inferior: Ícono distintivo del espacio + Escudo oficial de la institución */}
                <div className="px-5 py-4 bg-card flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* IZQUIERDA: Ícono distintivo del espacio (PERMANENTE, nunca se reemplaza por el logo) */}
                    <div className="flex items-center gap-4 min-w-0">
                        <div
                            className="size-16 rounded-lg border border-border/80 bg-background shadow-xs flex items-center justify-center overflow-hidden shrink-0  ring-4 ring-card z-10 text-foreground"
                            style={{ backgroundColor: `${currentPalette.hex}18` }}
                            title={`Ícono distintivo del espacio: ${lenioIcons.find((i) => i.id === iconId)?.label || iconId}`}
                        >
                            <WorkspaceIcon
                                iconId={iconId || (isInstitutional ? "school" : "briefcase")}
                                size={28}
                            />
                        </div>

                        <div className="min-w-0 space-y-0.5">
                            <h3 className="text-lg font-medium  text-foreground truncate">
                                {institutionName || name || "Institución Educativa"}
                            </h3>
                            <p className="text-sm text-muted-foreground font-medium truncate flex items-center gap-1.5">
                                <span>{campus ? `${name} · ${campus}` : name ? name : "Espacio institucional oficial"}</span>
                            </p>
                        </div>
                    </div>

                    {/* DERECHA: Marco para el Escudo / Logo Oficial de la Institución */}
                    <div className="flex items-center gap-3 p-2 px-3 rounded-lg border border-border/80 bg-muted/20 self-start md:self-center shrink-0">
                        <div className="size-12 rounded-md border border-border bg-background shadow-2xs flex items-center justify-center overflow-hidden shrink-0">
                            {logoUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={logoUrl}
                                    alt="Escudo oficial"
                                    className="size-full object-contain p-1"
                                />
                            ) : (
                                <Shield className="size-6 text-muted-foreground/40" />
                            )}
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-foreground">Escudo </span>
                                {logoUrl ? (
                                    <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-normal">
                                        Cargado
                                    </Badge>
                                ) : (
                                    <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-muted-foreground font-normal">
                                        Sin escudo
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Button
                                    id="inst-logo-uploader"
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-[11px] h-6 px-2 gap-1 cursor-pointer"
                                >
                                    <Upload className="size-3" />
                                    <span>{logoUrl ? "Cambiar escudo" : "Subir escudo"}</span>
                                </Button>
                                {logoUrl && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        onClick={handleRemoveLogo}
                                        className="text-[11px] h-6 px-1.5 text-muted-foreground hover:text-destructive cursor-pointer"
                                        title="Eliminar escudo institucional"
                                    >
                                        <X className="size-3" />
                                    </Button>
                                )}
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoUpload}
                        />
                    </div>
                </div>
            </div>

            {/* SECCIÓN 1: INFORMACIÓN GENERAL CON SECCIONES EN COLLAPSIBLES */}
            <div className="rounded-lg border border-border bg-card shadow-2xs overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-border/60">
                    <h3 className="text-lg font-medium text-foreground">
                        Información general
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Identificación oficial, caracterización educativa, ubicación y canales de contacto.
                    </p>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                    {/* 1. IDENTIFICACIÓN Y CARACTERIZACIÓN */}
                    <Collapsible
                        open={openIdentification}
                        onOpenChange={setOpenIdentification}
                        className="rounded-lg border border-border/80 bg-background/50 shadow-2xs overflow-hidden"
                    >
                        <CollapsibleTrigger asChild>
                            <button
                                type="button"
                                className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-muted/30 transition-colors cursor-pointer select-none"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-md bg-muted/60 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                                        <Building2 className="size-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-foreground">
                                            Identificación y caracterización
                                        </h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Razón social, acreditación, jornada y ciclos educativos.
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown
                                    className={cn(
                                        "size-4 text-muted-foreground transition-transform duration-200 shrink-0",
                                        openIdentification && "rotate-180"
                                    )}
                                />
                            </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <div className="divide-y divide-border/60 border-t border-border/60">
                                {/* Nombre formal */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-formal-name" className="text-sm font-medium text-foreground">
                                            Nombre de la institución educativa <span className="text-destructive">*</span>
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Razón social oficial que aparece en certificados y boletines.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-formal-name"
                                            value={institutionName}
                                            onChange={(e) => setInstitutionName(e.target.value)}
                                            placeholder="Ej: Colegio Juan Lozano y Lozano IED"
                                            maxLength={150}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Nombre del workspace */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-ws-name" className="text-sm font-medium text-foreground">
                                            Nombre del espacio de trabajo <span className="text-destructive">*</span>
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Título del espacio visible en la barra lateral de navegación.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-ws-name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Ej: Colegio Juan Lozano y Lozano JT"
                                            maxLength={100}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Sede o campus */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-campus" className="text-sm font-medium text-foreground">
                                            Sede o campus
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Campus principal o subsede donde opera la institución.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-campus"
                                            value={campus}
                                            onChange={(e) => setCampus(e.target.value)}
                                            placeholder="Ej: Sede Principal / Sede A"
                                            maxLength={100}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Tipo de institución */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label className="text-sm font-medium text-foreground">
                                            Tipo de institución
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Naturaleza jurídica y administrativa del establecimiento.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Select value={institutionType} onValueChange={setInstitutionType}>
                                            <SelectTrigger id="inst-type" className="sm:text-sm bg-background/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {INSTITUTION_TYPES.map((type) => (
                                                    <SelectItem key={type} value={type} className="text-xs sm:text-sm">
                                                        {type}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Niveles de educación (Dropdown multiselect con checkboxes) */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label className="text-sm font-medium text-foreground">
                                            Niveles de educación
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Ciclos formativos autorizados en la institución.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    id="inst-levels"
                                                    variant="outline"
                                                    role="combobox"
                                                    className="w-full justify-between text-xs sm:text-sm h-9 font-normal bg-background/50"
                                                >
                                                    <div className="flex items-center gap-1.5 truncate">
                                                        {selectedLevels.length === 0 ? (
                                                            <span className="text-muted-foreground">Seleccionar niveles...</span>
                                                        ) : selectedLevels.length === EDUCATIONAL_LEVELS.length ? (
                                                            <span>Todos los niveles (Preescolar a Media)</span>
                                                        ) : (
                                                            <div className="flex items-center gap-1 truncate">
                                                                {selectedLevels.map((lvlId) => {
                                                                    const match = EDUCATIONAL_LEVELS.find((l) => l.id === lvlId)
                                                                    return (
                                                                        <Badge
                                                                            key={lvlId}
                                                                            variant="secondary"
                                                                            className="text-[10px] px-1.5 py-0 h-5 font-normal"
                                                                        >
                                                                            {match?.label || lvlId}
                                                                        </Badge>
                                                                    )
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <ChevronDown className="size-3.5 text-muted-foreground shrink-0 ml-2" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-80 p-3 space-y-2 text-xs" align="start">
                                                <p className="text-xs font-semibold text-foreground pb-1 border-b border-border/50">
                                                    Niveles formativos autorizados
                                                </p>
                                                <div className="space-y-2 pt-1">
                                                    {EDUCATIONAL_LEVELS.map((lvl) => {
                                                        const isChecked = selectedLevels.includes(lvl.id)
                                                        return (
                                                            <div
                                                                key={lvl.id}
                                                                onClick={() => handleToggleLevel(lvl.id)}
                                                                className="flex items-start gap-2.5 p-1.5 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                                                            >
                                                                <Checkbox
                                                                    checked={isChecked}
                                                                    onCheckedChange={() => handleToggleLevel(lvl.id)}
                                                                    className="mt-0.5"
                                                                />
                                                                <div className="space-y-0.5">
                                                                    <p className="text-xs font-medium text-foreground">
                                                                        {lvl.label}
                                                                    </p>
                                                                    <p className="text-[11px] text-muted-foreground leading-tight">
                                                                        {lvl.description}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                </div>

                                {/* Jornada escolar */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label className="text-sm font-medium text-foreground">
                                            Jornada escolar
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Horario de prestación del servicio formativo.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Select value={schedule} onValueChange={setSchedule}>
                                            <SelectTrigger id="inst-schedule" className="sm:text-sm bg-background/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SCHEDULE_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt} className="text-xs sm:text-sm">
                                                        {opt}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Código DANE */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-dane" className="text-sm font-medium text-foreground">
                                            Código DANE
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Identificador oficial de 12 dígitos ante el Ministerio de Educación.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-dane"
                                            value={daneCode}
                                            onChange={(e) => setDaneCode(e.target.value)}
                                            placeholder="Ej: 111001012345"
                                            maxLength={20}
                                            className="sm:text-sm font-mono bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* NIT institucional */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-nit" className="text-sm font-medium text-foreground">
                                            NIT institucional
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Número de identificación tributaria ante la DIAN.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-nit"
                                            value={nit}
                                            onChange={(e) => setNit(e.target.value)}
                                            placeholder="Ej: 899.999.061-9"
                                            maxLength={25}
                                            className="sm:text-sm font-mono bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Calendario escolar */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label className="text-sm font-medium text-foreground">
                                            Calendario escolar
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Régimen anual de inicio y culminación de clases.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Select value={calendar} onValueChange={setCalendar}>
                                            <SelectTrigger id="inst-calendar" className="sm:text-sm bg-background/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CALENDAR_OPTIONS.map((cal) => (
                                                    <SelectItem key={cal.value} value={cal.value} className="text-xs sm:text-sm">
                                                        {cal.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Reseña institucional */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0 pt-1">
                                        <Label htmlFor="inst-desc" className="text-sm font-medium text-foreground">
                                            Reseña o Descripción
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Breve síntesis sobre el proyecto educativo institucional (PEI).
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Textarea
                                            id="inst-desc"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Breve reseña sobre el proyecto educativo institucional (PEI) y propósito pedagógico..."
                                            className="text-xs sm:text-sm min-h-[72px] resize-none bg-background/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CollapsibleContent>
                    </Collapsible>

                    {/* 2. UBICACIÓN Y SEDE */}
                    <Collapsible
                        open={openLocation}
                        onOpenChange={setOpenLocation}
                        className="rounded-lg border border-border/80 bg-background/50 shadow-2xs overflow-hidden"
                    >
                        <CollapsibleTrigger asChild>
                            <button
                                type="button"
                                className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-muted/30 transition-colors cursor-pointer select-none"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-md bg-muted/60 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                                        <MapPin className="size-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-foreground">
                                            Ubicación geográfica
                                        </h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            País, departamento, municipio y nomenclatura oficial de la sede.
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown
                                    className={cn(
                                        "size-4 text-muted-foreground transition-transform duration-200 shrink-0",
                                        openLocation && "rotate-180"
                                    )}
                                />
                            </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <div className="divide-y divide-border/60 border-t border-border/60">
                                {/* País */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-country" className="text-sm font-medium text-foreground">
                                            País
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            País donde se encuentra ubicada la institución educativa.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-country"
                                            value={country}
                                            onChange={(e) => setCountry(e.target.value)}
                                            placeholder="Colombia"
                                            maxLength={60}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Departamento */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label className="text-sm font-medium text-foreground">
                                            Departamento
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            División político-administrativa o departamento oficial.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Select
                                            value={department || "none"}
                                            onValueChange={(v) => setDepartment(v === "none" ? "" : v)}
                                        >
                                            <SelectTrigger id="inst-department" className="sm:text-sm bg-background/50">
                                                <SelectValue placeholder="Seleccionar departamento..." />
                                            </SelectTrigger>
                                            <SelectContent className="max-h-60">
                                                <SelectItem value="none" className="text-xs sm:text-sm text-muted-foreground">
                                                    Sin especificar
                                                </SelectItem>
                                                {COLOMBIAN_DEPARTMENTS.map((dept) => (
                                                    <SelectItem key={dept} value={dept} className="text-xs sm:text-sm">
                                                        {dept}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Ciudad o municipio */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-city" className="text-sm font-medium text-foreground">
                                            Ciudad o municipio
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Municipio o distrito donde opera la sede escolar.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-city"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="Ej: Bogotá D.C. / Medellín / Cali"
                                            maxLength={100}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>

                                {/* Dirección física */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-address" className="text-sm font-medium text-foreground">
                                            Dirección física
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Nomenclatura oficial o dirección de las instalaciones escolares.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <Input
                                            id="inst-address"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Ej: Carrera 15 # 45-20 Sur"
                                            maxLength={150}
                                            className="sm:text-sm bg-background/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CollapsibleContent>
                    </Collapsible>

                    {/* 3. CANALES DE CONTACTO Y COMUNICACIÓN */}
                    <Collapsible
                        open={openContact}
                        onOpenChange={setOpenContact}
                        className="rounded-lg border border-border/80 bg-background/50 shadow-2xs overflow-hidden"
                    >
                        <CollapsibleTrigger asChild>
                            <button
                                type="button"
                                className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-muted/30 transition-colors cursor-pointer select-none"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-md bg-muted/60 border border-border/60 flex items-center justify-center shrink-0 text-foreground">
                                        <Phone className="size-4 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-foreground">
                                            Canales de contacto
                                        </h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Líneas de atención, correo administrativo y portal web oficial.
                                        </p>
                                    </div>
                                </div>
                                <ChevronDown
                                    className={cn(
                                        "size-4 text-muted-foreground transition-transform duration-200 shrink-0",
                                        openContact && "rotate-180"
                                    )}
                                />
                            </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <div className="divide-y divide-border/60 border-t border-border/60">
                                {/* Contacto administrativo (Nombre) */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-contact-name" className="text-sm font-medium text-foreground">
                                            Contacto administrativo
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Nombre del funcionario o responsable de secretaría.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <div className="relative">
                                            <User className="size-3.5 absolute left-3 top-3 text-muted-foreground" />
                                            <Input
                                                id="inst-contact-name"
                                                value={contactName}
                                                onChange={(e) => setContactName(e.target.value)}
                                                placeholder="Ej: Lic. Gloria María Ramírez (Secretaría General)"
                                                maxLength={100}
                                                className="sm:text-sm pl-8.5 bg-background/50"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Correo electrónico */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-contact-email" className="text-sm font-medium text-foreground">
                                            Correo electrónico
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Canal oficial para trámites, certificados y notificaciones.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <div className="relative">
                                            <Mail className="size-3.5 absolute left-3 top-3 text-muted-foreground" />
                                            <Input
                                                id="inst-contact-email"
                                                type="email"
                                                value={contactEmail}
                                                onChange={(e) => setContactEmail(e.target.value)}
                                                placeholder="contacto@colegio.edu.co"
                                                maxLength={100}
                                                className="sm:text-sm pl-8.5 bg-background/50"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Número de teléfono */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-contact-phone" className="text-sm font-medium text-foreground">
                                            Número de teléfono
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Línea fija institucional, conmutador o celular oficial.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <div className="relative">
                                            <Phone className="size-3.5 absolute left-3 top-3 text-muted-foreground" />
                                            <Input
                                                id="inst-contact-phone"
                                                type="tel"
                                                value={contactPhone}
                                                onChange={(e) => setContactPhone(e.target.value)}
                                                placeholder="Ej: (601) 345 6789 / +57 310 123 4567"
                                                maxLength={40}
                                                className="sm:text-sm pl-8.5 bg-background/50"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Sitio web oficial */}
                                <div className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
                                    <div className="space-y-0.5 sm:max-w-xs md:max-w-sm shrink-0">
                                        <Label htmlFor="inst-web" className="text-sm font-medium text-foreground">
                                            Sitio web oficial
                                        </Label>
                                        <p className="text-xs text-muted-foreground">
                                            Portal web institucional o página pública del colegio.
                                        </p>
                                    </div>
                                    <div className="w-full sm:max-w-md">
                                        <div className="relative">
                                            <Globe2 className="size-3.5 absolute left-3 top-3 text-muted-foreground" />
                                            <Input
                                                id="inst-web"
                                                type="url"
                                                value={website}
                                                onChange={(e) => setWebsite(e.target.value)}
                                                placeholder="https://colegiojuanlozano.edu.co"
                                                maxLength={120}
                                                className="sm:text-sm pl-8.5 bg-background/50"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                </div>

                {/* Footer de acción de Información General */}
                <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-muted/20 border-t border-border/60 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                        {isGeneralDirty ? "Tienes cambios pendientes por guardar en la información general." : "Todos los datos generales están sincronizados."}
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSaveGeneral}
                        disabled={!isGeneralDirty || updateMutation.isPending}
                        className="text-xs gap-1.5 h-8 cursor-pointer"
                    >
                        {updateMutation.isPending ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Guardando...</span>
                            </>
                        ) : isGeneralSaved ? (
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
            </div>

            {/* SECCIÓN 2: PERSONALIZACIÓN */}
            <div className="rounded-lg border border-border bg-card shadow-2xs overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-border/60">
                    <h3 className="text-lg font-medium text-foreground">
                        Personalización y apariencia
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Color identificador, distintivo gráfico y modo de tema de la aplicación.
                    </p>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Color del workspace */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-medium text-foreground">
                                    Color distintivo del espacio
                                </Label>
                                <span
                                    className="size-3.5 rounded-full border border-black/10 shrink-0"
                                    style={{ backgroundColor: currentPalette.hex }}
                                    title={currentPalette.name}
                                />
                            </div>
                            <div className="grid grid-cols-6 sm:grid-cols-12 md:grid-cols-6 gap-2">
                                {lenioPalette.map((item) => {
                                    const isSelected = paletteId === item.id
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setPaletteId(item.id)}
                                            className={cn(
                                                "size-7 rounded-full border flex items-center justify-center transition-all cursor-pointer",
                                                isSelected
                                                    ? "ring-2 ring-foreground ring-offset-2 scale-110 shadow-xs"
                                                    : "hover:scale-105 opacity-85 hover:opacity-100"
                                            )}
                                            style={{ backgroundColor: item.hex }}
                                            title={item.name}
                                        >
                                            {isSelected && <Check className="size-3.5" style={{ color: item.text }} />}
                                        </button>
                                    )
                                })}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                Seleccionado: <strong className="font-medium text-foreground">{currentPalette.name}</strong>
                            </p>
                        </div>

                        {/* Ícono del workspace */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-medium text-foreground">
                                    Ícono distintivo
                                </Label>
                                <div className="size-5 rounded bg-muted/60 flex items-center justify-center">
                                    <WorkspaceIcon iconId={iconId} size={14} />
                                </div>
                            </div>
                            <div className="grid grid-cols-6 sm:grid-cols-12 md:grid-cols-6 gap-1.5">
                                {lenioIcons.map((item) => {
                                    const isSelected = iconId === item.id
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setIconId(item.id)}
                                            className={cn(
                                                "size-7 rounded-md border flex items-center justify-center text-sm transition-all cursor-pointer",
                                                isSelected
                                                    ? "bg-muted border-foreground/40 ring-1.5 ring-foreground/20 scale-105"
                                                    : "hover:bg-muted/40 border-border/60"
                                            )}
                                            title={item.label}
                                        >
                                            <WorkspaceIcon iconId={item.id} size={15} />
                                        </button>
                                    )
                                })}
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                                Ícono actual: <strong className="font-medium text-foreground">{lenioIcons.find((i) => i.id === iconId)?.label || iconId}</strong>
                            </p>
                        </div>
                    </div>

                    {/* Modo Claro u Oscuro */}
                    <div className="pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                            <Label className="text-xs font-medium text-foreground">
                                Modo de apariencia
                            </Label>
                            <p className="text-[11px] text-muted-foreground">
                                Alterna entre tema claro, oscuro o sincronizado con el sistema.
                            </p>
                        </div>
                        <div className="inline-flex items-center p-1 bg-muted/40 rounded-lg border border-border/50 gap-1">
                            <button
                                type="button"
                                onClick={() => setTheme("light")}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer",
                                    theme === "light"
                                        ? "bg-background text-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Sun className="size-3.5" />
                                <span>Claro</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTheme("dark")}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer",
                                    theme === "dark"
                                        ? "bg-background text-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Moon className="size-3.5" />
                                <span>Oscuro</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setTheme("system")}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer",
                                    theme === "system"
                                        ? "bg-background text-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Monitor className="size-3.5" />
                                <span>Sistema</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer de acción de Personalización */}
                <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-muted/20 border-t border-border/60 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                        {isPersonalizationDirty ? "Tienes ajustes de color o ícono sin guardar." : "La apariencia del espacio está sincronizada."}
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSavePersonalization}
                        disabled={!isPersonalizationDirty || updateMutation.isPending}
                        className="text-xs gap-1.5 h-8 cursor-pointer"
                    >
                        {updateMutation.isPending ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Guardando...</span>
                            </>
                        ) : isPersonalizationSaved ? (
                            <>
                                <Check className="size-3.5 text-emerald-500" />
                                <span>Guardado</span>
                            </>
                        ) : (
                            <>
                                <Save className="size-3.5" />
                                <span>Guardar personalización</span>
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Indicador Flotante de Completitud Institucional (Desplegable hacia arriba, se oculta al estar 100% completo) */}
            <InstitutionalCompletionWidget
                institutionName={institutionName}
                name={name}
                campus={campus}
                institutionType={institutionType}
                educationalLevels={selectedLevels}
                schedule={schedule}
                daneCode={daneCode}
                nit={nit}
                calendar={calendar}
                country={country}
                department={department}
                city={city}
                address={address}
                contactName={contactName}
                contactEmail={contactEmail}
                contactPhone={contactPhone}
                website={website}
                logoUrl={logoUrl}
                onNavigateToField={handleNavigateToField}
            />
        </div>
    )
}
