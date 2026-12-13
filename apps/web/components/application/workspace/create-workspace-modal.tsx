"use client"

import React, { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Badge } from "@workspace/ui/components/badge"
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
    Check,
    ArrowRight,
    ArrowLeft,
    Sparkles,
    ShieldCheck,
    Users,
    Globe2,
    Mail,
    AlertCircle,
    Loader2,
    School,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useCreateWorkspace, EducationalLevel, CreateWorkspacePayload, parseWorkspaceError } from "@/hooks/workspace/use-create-workspace"

export interface CreateWorkspaceModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialType?: "Institutional" | "Personal" | null
}

const COUNTRIES = [
    { code: "CO", name: "Colombia", flag: "🇨🇴", timezone: "America/Bogota", currency: "COP" },
    { code: "MX", name: "México", flag: "🇲🇽", timezone: "America/Mexico_City", currency: "MXN" },
    { code: "PE", name: "Perú", flag: "🇵🇪", timezone: "America/Lima", currency: "PEN" },
    { code: "EC", name: "Ecuador", flag: "🇪🇨", timezone: "America/Guayaquil", currency: "USD" },
    { code: "CL", name: "Chile", flag: "🇨🇱", timezone: "America/Santiago", currency: "CLP" },
    { code: "AR", name: "Argentina", flag: "🇦🇷", timezone: "America/Argentina/Buenos_Aires", currency: "ARS" },
    { code: "ES", name: "España", flag: "🇪🇸", timezone: "Europe/Madrid", currency: "EUR" },
    { code: "US", name: "Estados Unidos", flag: "🇺🇸", timezone: "America/New_York", currency: "USD" },
    { code: "PA", name: "Panamá", flag: "🇵🇦", timezone: "America/Panama", currency: "USD" },
    { code: "CR", name: "Costa Rica", flag: "🇨🇷", timezone: "America/Costa_Rica", currency: "CRC" },
    { code: "GT", name: "Guatemala", flag: "🇬🇹", timezone: "America/Guatemala", currency: "GTQ" },
    { code: "DO", name: "Rep. Dominicana", flag: "🇩🇴", timezone: "America/Santo_Domingo", currency: "DOP" },
    { code: "BO", name: "Bolivia", flag: "🇧🇴", timezone: "America/La_Paz", currency: "BOB" },
    { code: "UY", name: "Uruguay", flag: "🇺🇾", timezone: "America/Montevideo", currency: "UYU" },
]

const COMMON_TIMEZONES = [
    "America/Bogota",
    "America/Mexico_City",
    "America/Lima",
    "America/Guayaquil",
    "America/Santiago",
    "America/Argentina/Buenos_Aires",
    "America/Caracas",
    "America/Panama",
    "America/Costa_Rica",
    "America/Guatemala",
    "America/Santo_Domingo",
    "America/La_Paz",
    "America/Montevideo",
    "America/New_York",
    "America/Chicago",
    "Europe/Madrid",
]

const INSTITUTION_TYPES = [
    "Colegio Privado",
    "Colegio Público",
    "Universidad",
    "Instituto Técnico",
    "Centro de Idiomas",
    "Centro de Formación Continua",
    "Otro",
]

const EDUCATIONAL_LEVELS: { value: EducationalLevel; label: string; desc: string }[] = [
    { value: "K12", label: "K12 (Primaria y Secundaria)", desc: "Educación básica, primaria y bachillerato" },
    { value: "HigherEducation", label: "Educación Superior", desc: "Universidades, pregrados y posgrados" },
    { value: "TechnicalBootcamp", label: "Técnico / Laboral", desc: "Institutos técnicos, bootcamps y academias" },
    { value: "Other", label: "Otro", desc: "Entornos de tutoría, academias libres o consultoría" },
]

function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}

export function CreateWorkspaceModal({
    open,
    onOpenChange,
    initialType,
}: CreateWorkspaceModalProps) {
    const [step, setStep] = useState<1 | 2>(1)
    const [selectedType, setSelectedType] = useState<"Institutional" | "Personal">("Institutional")

    // Form state
    const [name, setName] = useState("")
    const [institutionName, setInstitutionName] = useState("")
    const [slug, setSlug] = useState("")
    const [isSlugTouched, setIsSlugTouched] = useState(false)
    const [country, setCountry] = useState("CO")
    const [timezone, setTimezone] = useState("America/Bogota")
    const [institutionType, setInstitutionType] = useState<string>("Colegio Privado")
    const [educationalLevel, setEducationalLevel] = useState<EducationalLevel>("K12")
    const [contactEmail, setContactEmail] = useState("")
    const [website, setWebsite] = useState("")
    const [description, setDescription] = useState("")
    const [currency, setCurrency] = useState("USD")
    const [language, setLanguage] = useState("es")

    // Validation & Error state
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [serverError, setServerError] = useState<{ title: string; message: string } | null>(null)

    const createWs = useCreateWorkspace()

    // Initialize or reset when modal opens
    useEffect(() => {
        if (open) {
            const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Bogota"
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Detecta la zona horaria del navegador y reinicia el formulario al abrir el modal
            setTimezone(detectedTz)

            if (initialType === "Institutional") {
                setSelectedType("Institutional")
                setStep(2)
            } else if (initialType === "Personal") {
                setSelectedType("Personal")
                setStep(2)
            } else {
                setSelectedType("Institutional")
                setStep(1)
            }

            setName("")
            setInstitutionName("")
            setSlug("")
            setIsSlugTouched(false)
            setCountry("CO")
            setInstitutionType("Colegio Privado")
            setEducationalLevel("K12")
            setContactEmail("")
            setWebsite("")
            setDescription("")
            setCurrency("USD")
            setLanguage("es")
            setErrors({})
            setServerError(null)
        }
    }, [open, initialType])

    // Real-time slug generation from name or institutionName
    const handleNameChange = (val: string) => {
        setName(val)
        if (!isSlugTouched) {
            const autoSlug = generateSlug(val || institutionName)
            setSlug(autoSlug)
        }
        if (errors.name) {
            setErrors((prev) => ({ ...prev, name: "" }))
        }
    }

    const handleInstitutionNameChange = (val: string) => {
        setInstitutionName(val)
        if (!isSlugTouched && !name) {
            const autoSlug = generateSlug(val)
            setSlug(autoSlug)
        }
        if (errors.institutionName) {
            setErrors((prev) => ({ ...prev, institutionName: "" }))
        }
    }

    const handleSlugChange = (val: string) => {
        setIsSlugTouched(true)
        const cleanSlug = val.toLowerCase().replace(/[^a-z0-9-]/g, "")
        setSlug(cleanSlug)
        if (errors.slug) {
            setErrors((prev) => ({ ...prev, slug: "" }))
        }
    }

    const handleCountryChange = (val: string) => {
        setCountry(val)
        const found = COUNTRIES.find((c) => c.code === val)
        if (found) {
            setTimezone(found.timezone)
        }
        if (errors.country) {
            setErrors((prev) => ({ ...prev, country: "" }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {}

        if (!name.trim()) {
            newErrors.name = "El nombre del espacio es obligatorio."
        } else if (name.trim().length > 100) {
            newErrors.name = "El nombre no puede superar los 100 caracteres."
        }

        if (selectedType === "Institutional") {
            if (!institutionName.trim()) {
                newErrors.institutionName = "El nombre de la institución es obligatorio."
            } else if (institutionName.trim().length > 150) {
                newErrors.institutionName = "El nombre institucional no puede superar los 150 caracteres."
            }

            if (!country) {
                newErrors.country = "El país es obligatorio."
            }
            if (!timezone) {
                newErrors.timezone = "La zona horaria es obligatoria."
            }

            if (slug && !/^[a-z0-9-]+$/.test(slug)) {
                newErrors.slug = "El enlace solo puede contener letras minúsculas, números y guiones."
            }

            if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
                newErrors.contactEmail = "Ingresa un correo electrónico válido."
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setServerError(null)

        if (!validateForm()) return

        const payload: CreateWorkspacePayload = {
            type: selectedType,
            name: name.trim(),
            country: country.trim().toUpperCase(),
            timezone: timezone.trim(),
            currency: currency || "USD",
            language: language || "es",
        }

        if (selectedType === "Institutional") {
            payload.institutionName = institutionName.trim()
            if (slug.trim()) payload.slug = slug.trim()
            if (institutionType) payload.institutionType = institutionType
            if (educationalLevel) payload.educationalLevel = educationalLevel
            if (contactEmail.trim()) payload.contactEmail = contactEmail.trim()
            if (website.trim()) payload.website = website.trim()
            if (description.trim()) payload.description = description.trim()
        }

        try {
            await createWs.mutateAsync(payload)
            onOpenChange(false)
        } catch (err) {
            const parsed = parseWorkspaceError(err)
            setServerError(parsed)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[92vh] flex flex-col p-0 overflow-hidden bg-white border border-border shadow-2xl">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 border-b border-border/60 bg-muted/20">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-medium shadow-xs">
                                {selectedType === "Institutional" ? (
                                    <Building2 className="size-5" />
                                ) : (
                                    <User className="size-5" />
                                )}
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
                                    {step === 1
                                        ? "Crear espacio de trabajo"
                                        : selectedType === "Institutional"
                                        ? "Configurar Espacio Institucional"
                                        : "Configurar Espacio Personal"}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                    {step === 1
                                        ? "Elige el tipo de entorno que deseas gestionar en Lenio."
                                        : selectedType === "Institutional"
                                        ? "Completa los datos de tu institución. Incluye 15 días de prueba con hasta 5 docentes."
                                        : "Define el nombre y ubicación de tu espacio personal docente."}
                                </DialogDescription>
                            </div>
                        </div>

                        {step === 2 && (
                            <Badge variant="outline" className="text-xs font-medium border-primary/20 bg-primary/5 text-primary">
                                Paso 2 de 2
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Server Error Alert */}
                {serverError && (
                    <div className="mx-6 mt-4 p-3.5 rounded-xl border border-rose-200 bg-rose-50/80 text-rose-900 flex items-start gap-3">
                        <AlertCircle className="size-5 text-rose-600 shrink-0 mt-0.5" />
                        <div className="flex-1 text-xs">
                            <p className="font-semibold text-rose-800">{serverError.title}</p>
                            <p className="text-rose-700 mt-0.5 leading-relaxed">{serverError.message}</p>
                        </div>
                    </div>
                )}

                {/* Body Content */}
                <div className="flex-1 overflow-y-auto px-6 py-5">
                    {step === 1 ? (
                        /* STEP 1: Type Selection */
                        <div className="space-y-4">
                            <p className="text-xs font-medium text-muted-foreground">
                                Selecciona el propósito de este nuevo espacio:
                            </p>

                            <div className="grid sm:grid-cols-2 gap-4">
                                {/* Option: Institutional */}
                                <div
                                    onClick={() => setSelectedType("Institutional")}
                                    className={cn(
                                        "relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 text-left hover:shadow-md",
                                        selectedType === "Institutional"
                                            ? "border-primary bg-primary/[0.03] shadow-xs"
                                            : "border-border/80 bg-background hover:border-border hover:bg-muted/30"
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div className="size-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
                                            <Building2 className="size-5" />
                                        </div>
                                        <Badge className="bg-emerald-600 hover:bg-emerald-600 text-[10px] font-semibold text-white px-2 py-0.5 tracking-tight shadow-xs">
                                            15 DÍAS DE PRUEBA
                                        </Badge>
                                    </div>

                                    <h4 className="font-semibold text-sm text-foreground mb-1">
                                        Espacio Institucional
                                    </h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                                        Para colegios, universidades y centros educativos con equipos docentes.
                                    </p>

                                    <div className="mt-auto pt-3 border-t border-border/50 space-y-1.5 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-2 text-foreground font-medium">
                                            <Users className="size-3.5 text-primary" />
                                            <span>Hasta 5 colaboradores incluidos</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className="size-3.5 text-emerald-600" />
                                            <span>Rol de Propietario (Owner)</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <School className="size-3.5 text-muted-foreground" />
                                            <span>Biblioteca y formatos centralizados</span>
                                        </div>
                                    </div>

                                    {selectedType === "Institutional" && (
                                        <div className="absolute top-3 right-3 size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                                            <Check className="size-3 stroke-[3]" />
                                        </div>
                                    )}
                                </div>

                                {/* Option: Personal */}
                                <div
                                    onClick={() => setSelectedType("Personal")}
                                    className={cn(
                                        "relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 text-left hover:shadow-md",
                                        selectedType === "Personal"
                                            ? "border-primary bg-primary/[0.03] shadow-xs"
                                            : "border-border/80 bg-background hover:border-border hover:bg-muted/30"
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-2 mb-3">
                                        <div className="size-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                                            <User className="size-5" />
                                        </div>
                                        <Badge variant="secondary" className="text-[10px] text-muted-foreground font-medium">
                                            Docente individual
                                        </Badge>
                                    </div>

                                    <h4 className="font-semibold text-sm text-foreground mb-1">
                                        Espacio Personal
                                    </h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                                        Para tu gestión académica individual como docente o tutor particular.
                                    </p>

                                    <div className="mt-auto pt-3 border-t border-border/50 space-y-1.5 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <Check className="size-3.5 text-emerald-600" />
                                            <span>Clases y planeadores propios</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Check className="size-3.5 text-emerald-600" />
                                            <span>Libreta de notas y asistencia</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Check className="size-3.5 text-emerald-600" />
                                            <span>Formatos y repositorio personal</span>
                                        </div>
                                    </div>

                                    {selectedType === "Personal" && (
                                        <div className="absolute top-3 right-3 size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                                            <Check className="size-3 stroke-[3]" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* STEP 2: Form Configuration */
                        <form id="workspace-form" onSubmit={handleSubmit} className="space-y-4">
                            {selectedType === "Institutional" ? (
                                <>
                                    {/* Highlights banner */}
                                    <div className="p-3 rounded-xl bg-gradient-to-r from-violet-50 to-primary/5 border border-primary/15 flex items-center gap-3">
                                        <Sparkles className="size-5 text-primary shrink-0" />
                                        <div className="text-xs">
                                            <span className="font-semibold text-foreground">
                                                Período de prueba de 15 días activo tras la creación.
                                            </span>{" "}
                                            <span className="text-muted-foreground">
                                                Podrás invitar hasta 5 docentes sin requerir tarjeta de crédito.
                                            </span>
                                        </div>
                                    </div>

                                    {/* Name & Institution Name */}
                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="ws-name" className="text-xs font-semibold text-foreground">
                                                Nombre del Espacio <span className="text-rose-500">*</span>
                                            </Label>
                                            <Input
                                                id="ws-name"
                                                value={name}
                                                onChange={(e) => handleNameChange(e.target.value)}
                                                placeholder="Ej: Colegio San José - Sede Principal"
                                                maxLength={100}
                                                className={cn("", errors.name && "border-rose-500 focus-visible:ring-rose-500")}
                                            />
                                            {errors.name ? (
                                                <p className="text-[11px] text-rose-500 font-medium">{errors.name}</p>
                                            ) : (
                                                <p className="text-[10px] text-muted-foreground">Máx. 100 caracteres</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="inst-name" className="text-xs font-semibold text-foreground">
                                                Nombre de la Institución <span className="text-rose-500">*</span>
                                            </Label>
                                            <Input
                                                id="inst-name"
                                                value={institutionName}
                                                onChange={(e) => handleInstitutionNameChange(e.target.value)}
                                                placeholder="Ej: Colegio San José"
                                                maxLength={150}
                                                className={cn("", errors.institutionName && "border-rose-500 focus-visible:ring-rose-500")}
                                            />
                                            {errors.institutionName ? (
                                                <p className="text-[11px] text-rose-500 font-medium">{errors.institutionName}</p>
                                            ) : (
                                                <p className="text-[10px] text-muted-foreground">Razón social o nombre formal (máx. 150)</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Slug & Preview */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="ws-slug" className="text-xs font-semibold text-foreground">
                                                Enlace personalizado (Slug)
                                            </Label>
                                            <span className="text-[10px] text-muted-foreground">
                                                Generado automáticamente
                                            </span>
                                        </div>
                                        <div className="flex rounded-md border border-input focus-within:ring-2 focus-within:ring-ring focus-within:border-primary overflow-hidden h-9">
                                            <span className="inline-flex items-center px-2.5 bg-muted text-muted-foreground text-xs border-r select-none">
                                                lenio.app/w/
                                            </span>
                                            <input
                                                id="ws-slug"
                                                type="text"
                                                value={slug}
                                                onChange={(e) => handleSlugChange(e.target.value)}
                                                placeholder="colegio-san-jose"
                                                className="flex-1 px-3 text-xs bg-background outline-none font-mono"
                                            />
                                        </div>
                                        {errors.slug ? (
                                            <p className="text-[11px] text-rose-500 font-medium">{errors.slug}</p>
                                        ) : (
                                            <p className="text-[10px] text-muted-foreground">
                                                Opcional. Minúsculas, números y guiones. Si se omite, el backend genera uno por defecto.
                                            </p>
                                        )}
                                    </div>

                                    {/* Educational Level & Institution Type */}
                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                Nivel Educativo
                                            </Label>
                                            <Select
                                                value={educationalLevel}
                                                onValueChange={(val: EducationalLevel) => setEducationalLevel(val)}
                                            >
                                                <SelectTrigger className="">
                                                    <SelectValue placeholder="Selecciona el nivel" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {EDUCATIONAL_LEVELS.map((lvl) => (
                                                        <SelectItem key={lvl.value} value={lvl.value} className="text-xs">
                                                            {lvl.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                Tipo de Institución
                                            </Label>
                                            <Select
                                                value={institutionType}
                                                onValueChange={setInstitutionType}
                                            >
                                                <SelectTrigger className="">
                                                    <SelectValue placeholder="Tipo de institución" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {INSTITUTION_TYPES.map((t) => (
                                                        <SelectItem key={t} value={t} className="text-xs">
                                                            {t}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Country & Timezone */}
                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                País <span className="text-rose-500">*</span>
                                            </Label>
                                            <Select value={country} onValueChange={handleCountryChange}>
                                                <SelectTrigger className={cn("", errors.country && "border-rose-500")}>
                                                    <SelectValue placeholder="Selecciona un país" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {COUNTRIES.map((c) => (
                                                        <SelectItem key={c.code} value={c.code} className="text-xs">
                                                            <span className="mr-2">{c.flag}</span>
                                                            <span>{c.name}</span>
                                                            <span className="ml-1 text-muted-foreground font-mono">({c.code})</span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.country && (
                                                <p className="text-[11px] text-rose-500 font-medium">{errors.country}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                Zona Horaria (IANA) <span className="text-rose-500">*</span>
                                            </Label>
                                            <Select value={timezone} onValueChange={setTimezone}>
                                                <SelectTrigger className={cn("font-mono", errors.timezone && "border-rose-500")}>
                                                    <SelectValue placeholder="Zona horaria" />
                                                </SelectTrigger>
                                                <SelectContent className="max-h-56">
                                                    {COMMON_TIMEZONES.map((tz) => (
                                                        <SelectItem key={tz} value={tz} className="text-xs font-mono">
                                                            {tz}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.timezone && (
                                                <p className="text-[11px] text-rose-500 font-medium">{errors.timezone}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact Info (Optional) */}
                                    <div className="pt-2 border-t border-border/60 space-y-3">
                                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                            Contacto y Presencia Web (Opcional)
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-3.5">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="contact-email" className="text-xs font-medium text-foreground">
                                                    Correo institucional de contacto
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="size-3.5 absolute left-2.5 top-3 text-muted-foreground" />
                                                    <Input
                                                        id="contact-email"
                                                        type="email"
                                                        value={contactEmail}
                                                        onChange={(e) => setContactEmail(e.target.value)}
                                                        placeholder="contacto@colegio.edu.co"
                                                        className="pl-8"
                                                    />
                                                </div>
                                                {errors.contactEmail && (
                                                    <p className="text-[11px] text-rose-500 font-medium">{errors.contactEmail}</p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="inst-website" className="text-xs font-medium text-foreground">
                                                    Sitio web
                                                </Label>
                                                <div className="relative">
                                                    <Globe2 className="size-3.5 absolute left-2.5 top-3 text-muted-foreground" />
                                                    <Input
                                                        id="inst-website"
                                                        type="url"
                                                        value={website}
                                                        onChange={(e) => setWebsite(e.target.value)}
                                                        placeholder="https://colegio.edu.co"
                                                        className="pl-8"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="inst-desc" className="text-xs font-medium text-foreground">
                                                Descripción breve
                                            </Label>
                                            <Textarea
                                                id="inst-desc"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="Breve reseña sobre el espacio o sede..."
                                                className="text-xs min-h-[60px] resize-none"
                                            />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                /* STEP 2: Personal Workspace Form */
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="personal-name" className="text-xs font-semibold text-foreground">
                                            Nombre del Espacio <span className="text-rose-500">*</span>
                                        </Label>
                                        <Input
                                            id="personal-name"
                                            value={name}
                                            onChange={(e) => handleNameChange(e.target.value)}
                                            placeholder="Ej: Mi Espacio Docente"
                                            maxLength={100}
                                            className={cn("", errors.name && "border-rose-500")}
                                        />
                                        {errors.name && (
                                            <p className="text-[11px] text-rose-500 font-medium">{errors.name}</p>
                                        )}
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                País
                                            </Label>
                                            <Select value={country} onValueChange={handleCountryChange}>
                                                <SelectTrigger className="">
                                                    <SelectValue placeholder="Selecciona un país" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {COUNTRIES.map((c) => (
                                                        <SelectItem key={c.code} value={c.code} className="text-xs">
                                                            <span className="mr-2">{c.flag}</span>
                                                            <span>{c.name}</span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-semibold text-foreground">
                                                Zona Horaria
                                            </Label>
                                            <Select value={timezone} onValueChange={setTimezone}>
                                                <SelectTrigger className="font-mono">
                                                    <SelectValue placeholder="Zona horaria" />
                                                </SelectTrigger>
                                                <SelectContent className="max-h-56">
                                                    {COMMON_TIMEZONES.map((tz) => (
                                                        <SelectItem key={tz} value={tz} className="text-xs font-mono">
                                                            {tz}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </form>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 border-t border-border/60 bg-muted/20 flex items-center justify-between">
                    {step === 1 ? (
                        <>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                className="text-xs"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setStep(2)}
                                className="text-xs gap-1.5"
                            >
                                <span>Continuar</span>
                                <ArrowRight className="size-3.5" />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setStep(1)}
                                disabled={createWs.isPending}
                                className="text-xs gap-1.5"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Atrás</span>
                            </Button>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onOpenChange(false)}
                                    disabled={createWs.isPending}
                                    className="text-xs"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    form="workspace-form"
                                    size="sm"
                                    disabled={createWs.isPending}
                                    className="text-xs gap-2 min-w-[130px]"
                                >
                                    {createWs.isPending ? (
                                        <>
                                            <Loader2 className="size-3.5 animate-spin" />
                                            <span>Creando...</span>
                                        </>
                                    ) : (
                                        <>
                                            {selectedType === "Institutional" ? (
                                                <Building2 className="size-3.5" />
                                            ) : (
                                                <Check className="size-3.5" />
                                            )}
                                            <span>
                                                {selectedType === "Institutional"
                                                    ? "Crear Institucional"
                                                    : "Crear Espacio"}
                                            </span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
