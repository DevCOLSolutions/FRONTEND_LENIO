"use client"

import React, { useState } from "react"
import {
    Check,
    AlertCircle,
    ChevronUp,
    ChevronDown,
    X,
    Building2,
    MapPin,
    Phone,
    ArrowUpRight,
} from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export interface InstitutionalCompletionField {
    id: string
    label: string
    section: "identification" | "location" | "contact"
    elementId?: string
    isComplete: boolean
}

interface InstitutionalCompletionWidgetProps {
    institutionName: string
    name: string
    campus: string
    institutionType: string
    educationalLevels: string[]
    schedule: string
    daneCode: string
    nit: string
    calendar: string
    country: string
    department: string
    city: string
    address: string
    contactName: string
    contactEmail: string
    contactPhone: string
    website: string
    logoUrl: string | null
    onNavigateToField: (section: "identification" | "location" | "contact", elementId?: string) => void
}

export function InstitutionalCompletionWidget({
    institutionName,
    name,
    campus,
    institutionType,
    educationalLevels,
    schedule,
    daneCode,
    nit,
    calendar,
    country,
    department,
    city,
    address,
    contactName,
    contactEmail,
    contactPhone,
    website,
    logoUrl,
    onNavigateToField,
}: InstitutionalCompletionWidgetProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [showCompleted, setShowCompleted] = useState(false)

    // Lista de campos evaluados
    const fields: InstitutionalCompletionField[] = [
        // Identificación y caracterización
        {
            id: "institutionName",
            label: "Nombre de la institución",
            section: "identification",
            elementId: "inst-formal-name",
            isComplete: !!institutionName.trim() || !!name.trim(),
        },
        {
            id: "name",
            label: "Nombre del espacio",
            section: "identification",
            elementId: "inst-ws-name",
            isComplete: !!name.trim(),
        },
        {
            id: "campus",
            label: "Sede o campus",
            section: "identification",
            elementId: "inst-campus",
            isComplete: !!campus.trim(),
        },
        {
            id: "institutionType",
            label: "Tipo de institución",
            section: "identification",
            elementId: "inst-type",
            isComplete: !!institutionType.trim(),
        },
        {
            id: "educationalLevels",
            label: "Ciclos o niveles educativos",
            section: "identification",
            elementId: "inst-levels",
            isComplete: educationalLevels.length > 0,
        },
        {
            id: "schedule",
            label: "Jornada escolar",
            section: "identification",
            elementId: "inst-schedule",
            isComplete: !!schedule.trim(),
        },
        {
            id: "daneCode",
            label: "Código DANE",
            section: "identification",
            elementId: "inst-dane",
            isComplete: !!daneCode.trim(),
        },
        {
            id: "nit",
            label: "NIT institucional",
            section: "identification",
            elementId: "inst-nit",
            isComplete: !!nit.trim(),
        },
        {
            id: "calendar",
            label: "Calendario académico",
            section: "identification",
            elementId: "inst-calendar",
            isComplete: !!calendar.trim(),
        },
        {
            id: "logoUrl",
            label: "Escudo / Logo oficial",
            section: "identification",
            elementId: "inst-logo-uploader",
            isComplete: !!logoUrl,
        },

        // Ubicación geográfica
        {
            id: "country",
            label: "País",
            section: "location",
            elementId: "inst-country",
            isComplete: !!country.trim(),
        },
        {
            id: "department",
            label: "Departamento",
            section: "location",
            elementId: "inst-department",
            isComplete: !!department.trim(),
        },
        {
            id: "city",
            label: "Municipio / Ciudad",
            section: "location",
            elementId: "inst-city",
            isComplete: !!city.trim(),
        },
        {
            id: "address",
            label: "Dirección física",
            section: "location",
            elementId: "inst-address",
            isComplete: !!address.trim(),
        },

        // Canales y contacto
        {
            id: "contactName",
            label: "Contacto administrativo",
            section: "contact",
            elementId: "inst-contact-name",
            isComplete: !!contactName.trim(),
        },
        {
            id: "contactEmail",
            label: "Correo electrónico",
            section: "contact",
            elementId: "inst-contact-email",
            isComplete: !!contactEmail.trim(),
        },
        {
            id: "contactPhone",
            label: "Teléfono de contacto",
            section: "contact",
            elementId: "inst-contact-phone",
            isComplete: !!contactPhone.trim(),
        },
        {
            id: "website",
            label: "Sitio web oficial",
            section: "contact",
            elementId: "inst-web",
            isComplete: !!website.trim(),
        },
    ]

    const totalFields = fields.length
    const completedFields = fields.filter((f) => f.isComplete)
    const missingFields = fields.filter((f) => !f.isComplete)
    const completedCount = completedFields.length
    const missingCount = missingFields.length
    const percentage = Math.round((completedCount / totalFields) * 100)

    // REGLA DEL USUARIO: "si esta completo entonces no pones nada si falta eso que te digo."
    if (missingCount === 0) {
        return null
    }

    // Secciones para agrupar campos faltantes
    const sectionConfig = [
        {
            id: "identification",
            title: "Identificación y caracterización",
            icon: Building2,
            fields: missingFields.filter((f) => f.section === "identification"),
            completedInSec: completedFields.filter((f) => f.section === "identification").length,
            totalInSec: fields.filter((f) => f.section === "identification").length,
        },
        {
            id: "location",
            title: "Ubicación geográfica",
            icon: MapPin,
            fields: missingFields.filter((f) => f.section === "location"),
            completedInSec: completedFields.filter((f) => f.section === "location").length,
            totalInSec: fields.filter((f) => f.section === "location").length,
        },
        {
            id: "contact",
            title: "Canales de contacto",
            icon: Phone,
            fields: missingFields.filter((f) => f.section === "contact"),
            completedInSec: completedFields.filter((f) => f.section === "contact").length,
            totalInSec: fields.filter((f) => f.section === "contact").length,
        },
    ]

    return (
        <aside
            aria-label="Indicador flotante de completitud institucional"
            className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-end gap-2.5 max-w-[calc(100vw-3rem)]"
        >
            {/* BOTÓN DISPARADOR FLOTANTE (COLLAPSIBLE TRIGGER) */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center gap-2.5 rounded-full border border-border bg-card/95 backdrop-blur-md px-3.5 py-2 shadow-md transition-all duration-200 select-none cursor-pointer",
                    "hover:shadow-lg hover:border-foreground/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    isOpen && "ring-1 ring-border border-foreground/30"
                )}
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-2">
                    <span className="flex size-2 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-xs font-semibold text-foreground">
                        {missingCount} {missingCount === 1 ? "dato pendiente" : "datos pendientes"}
                    </span>
                </div>

                <Badge
                    variant="secondary"
                    className="h-5 px-1.5 text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                >
                    {percentage}%
                </Badge>

                {isOpen ? (
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                ) : (
                    <ChevronUp className="size-3.5 text-muted-foreground" />
                )}
            </button>

            {/* CONTENIDO DESPLEGABLE HACIA ARRIBA */}
            {isOpen && (
                <div
                    className={cn(
                        "w-80 sm:w-96 rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-xl overflow-hidden",
                        "animate-in fade-in-50 zoom-in-95 slide-in-from-bottom-2 duration-200 flex flex-col max-h-[75vh]"
                    )}
                >
                    {/* CABECERA DEL PANEL */}
                    <div className="p-4 border-b border-border/70 flex items-start justify-between gap-3 shrink-0">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-foreground">
                                    Completitud institucional
                                </h4>
                                <Badge
                                    variant="outline"
                                    className="text-[10px] py-0 px-1.5 font-medium border-border/80"
                                >
                                    {completedCount}/{totalFields}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Información requerida para membretes y reportes válidos.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                            onClick={() => setIsOpen(false)}
                            title="Cerrar panel"
                        >
                            <X className="size-4" />
                        </Button>
                    </div>

                    {/* BARRA DE PROGRESO */}
                    <div className="px-4 pt-3 shrink-0">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                            <span>Progreso de configuración</span>
                            <span className="font-semibold text-foreground">{percentage}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-500 rounded-full"
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>

                    {/* LISTA DE CAMPOS AGRUPADOS */}
                    <div className="p-4 overflow-y-auto space-y-4 text-xs">
                        {sectionConfig.map((sec) => {
                            if (sec.fields.length === 0) return null
                            const IconComponent = sec.icon

                            return (
                                <div key={sec.id} className="space-y-1.5">
                                    <div className="flex items-center justify-between text-muted-foreground">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <IconComponent className="size-3.5 text-primary" />
                                            <span className="text-[11px] font-semibold text-foreground">
                                                {sec.title}
                                            </span>
                                        </div>
                                        <span className="text-[10px]">
                                            {sec.completedInSec}/{sec.totalInSec}
                                        </span>
                                    </div>

                                    <div className="rounded-md border border-border/60 bg-background/50 divide-y divide-border/50 overflow-hidden">
                                        {sec.fields.map((field) => (
                                            <button
                                                key={field.id}
                                                type="button"
                                                onClick={() => {
                                                    onNavigateToField(field.section, field.elementId)
                                                }}
                                                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-muted/40 transition-colors group cursor-pointer"
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <AlertCircle className="size-3 text-amber-500 shrink-0" />
                                                    <span className="text-xs text-foreground truncate group-hover:text-primary transition-colors">
                                                        {field.label}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-muted-foreground flex items-center gap-0.5 shrink-0 group-hover:text-primary transition-colors">
                                                    <span>Llenar</span>
                                                    <ArrowUpRight className="size-3 opacity-60 group-hover:opacity-100" />
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}

                        {/* TOGGLE PARA REVISAR CAMPOS YA COMPLETADOS */}
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => setShowCompleted(!showCompleted)}
                                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 font-medium cursor-pointer"
                            >
                                <span>{showCompleted ? "Ocultar completados" : `Ver ${completedCount} ya completados`}</span>
                                {showCompleted ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />}
                            </button>

                            {showCompleted && (
                                <div className="mt-2 rounded-md border border-border/50 bg-background/30 divide-y divide-border/40 max-h-36 overflow-y-auto">
                                    {completedFields.map((field) => (
                                        <div
                                            key={field.id}
                                            className="px-3 py-1.5 flex items-center gap-2 text-muted-foreground"
                                        >
                                            <div className="size-3.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                <Check className="size-2.5" />
                                            </div>
                                            <span className="text-[11px] truncate">{field.label}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* PIE CON CONSEJO MINIMALISTA */}
                    <div className="px-4 py-2.5 bg-muted/30 border-t border-border/60 text-[11px] text-muted-foreground shrink-0">
                        Los datos se sincronizan con las actas y boletines emitidos.
                    </div>
                </div>
            )}
        </aside>
    )
}
