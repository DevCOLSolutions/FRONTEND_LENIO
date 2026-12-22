"use client"

import React, { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import {
    User,
    Users,
    HeartPulse,
    Loader2,
    MapPin,
    ShieldAlert,
} from "lucide-react"
import { uppercaseInput } from "@/lib/uppercase-input"
import { studentNotices } from "@/lib/student-notices"
import { ClassStudentsEmptyState } from "@/components/application/classes/details/students/class-students-empty-state"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useCreateStudent } from "@/hooks/students/use-create-student"
import { StudentCodeInputWithOnboarding } from "@/components/application/students/student-code-input-with-onboarding"
import { useParams } from "next/navigation"
import { CreateStudentPayload } from "@/types/student"

interface ManualMethodProps {
    onClose: () => void
    data?: {
        className?: string
        claseId?: string
        classId?: string
    }
}

const DOCUMENT_TYPES = [
    { value: "0", label: "Cédula de Ciudadanía (CC)" },
    { value: "1", label: "Tarjeta de Identidad (TI)" },
    { value: "2", label: "Registro Civil (RC)" },
    { value: "3", label: "Cédula de Extranjería (CE)" },
    { value: "4", label: "Pasaporte" },
    { value: "5", label: "Permiso Especial de Permanencia (PEP)" },
    { value: "6", label: "Sin documento / Otro" },
]

const GENDER_OPTIONS = [
    { value: "Masculino", label: "Masculino" },
    { value: "Femenino", label: "Femenino" },
    { value: "Otro", label: "Otro" },
    { value: "No especificado", label: "No especificado" },
]

const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]

export default function ManualMethod({ onClose, data }: ManualMethodProps) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const classId = data?.claseId || data?.classId || routeParams?.claseId
    const className = data?.className

    const [activeTab, setActiveTab] = useState<string>("general")
    // Uno a uno o pegando la lista (solo cuando se agrega a una clase)
    const [mode, setMode] = useState<"one" | "paste">("one")
    const createStudentMutation = useCreateStudent()
    // En un espacio personal no se piden datos de colegio
    const isInstitutional = useIsInstitutionalWorkspace()

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        studentCode: "",
        email: "",
        documentType: "0",
        documentNumber: "",
        birthDate: "",
        gender: "",
        address: "",
        city: "",
        guardianName: "",
        guardianEmail: "",
        guardianPhone: "",
        guardianRelationship: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        bloodType: "",
        medicalNotes: "",
        generalObservations: "",
    })

    const [errors, setErrors] = useState<Record<string, string>>({})

    const handleChange = (field: string, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors((prev) => {
                const updated = { ...prev }
                delete updated[field]
                return updated
            })
        }
    }

    const sanitize = (val?: string | null) => {
        if (!val) return null
        const trimmed = val.trim()
        return trimmed.length > 0 ? trimmed : null
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const newErrors: Record<string, string> = {}
        if (!form.firstName.trim()) {
            newErrors.firstName = "El primer nombre es obligatorio"
        }
        if (!form.lastName.trim()) {
            newErrors.lastName = "Los apellidos son obligatorios"
        }
        if (isInstitutional && !form.studentCode.trim()) {
            newErrors.studentCode = "El código es obligatorio. Ingresa un código o haz clic en el botón para asignar uno automático."
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            setActiveTab("general")
            studentNotices.missingFields()
            return
        }

        const payload: CreateStudentPayload = {
            firstName: form.firstName.trim().toUpperCase(),
            lastName: form.lastName.trim().toUpperCase(),
            // En un espacio personal no hay código propio: lo asigna el servidor
            studentCode: isInstitutional ? form.studentCode.trim().toUpperCase() : "",
            email: sanitize(form.email),
            documentType: Number(form.documentType) || 0,
            documentNumber: sanitize(form.documentNumber),
            birthDate: sanitize(form.birthDate),
            gender: sanitize(form.gender),
            address: sanitize(form.address),
            city: sanitize(form.city),
            guardianName: sanitize(form.guardianName),
            guardianEmail: sanitize(form.guardianEmail),
            guardianPhone: sanitize(form.guardianPhone),
            guardianRelationship: sanitize(form.guardianRelationship),
            emergencyContactName: sanitize(form.emergencyContactName),
            emergencyContactPhone: sanitize(form.emergencyContactPhone),
            bloodType: sanitize(form.bloodType),
            medicalNotes: sanitize(form.medicalNotes),
            generalObservations: sanitize(form.generalObservations),
        }

        try {
            await createStudentMutation.mutateAsync({
                payload,
                claseId: classId ?? null,
            })

            studentNotices.created(`${payload.firstName} ${payload.lastName}`, className)
            onClose()
        } catch (err) {
            const error = err as {
                status?: number
                statusCode?: number
                response?: { status?: number }
                data?: { status?: number; detail?: string }
                detail?: string
                message?: string
            }
            const isConflict =
                error?.status === 409 ||
                error?.statusCode === 409 ||
                error?.response?.status === 409 ||
                error?.data?.status === 409 ||
                error?.detail?.includes("already exists") ||
                error?.data?.detail?.includes("already exists") ||
                error?.message?.includes("already exists") ||
                error?.message?.includes("Conflict")
            if (isConflict) {
                setErrors((prev) => ({
                    ...prev,
                    studentCode: "Este código ya está en uso por otro estudiante en este espacio de trabajo.",
                }))
                setActiveTab("general")
                return
            }
            // El resto de errores ya los avisa el hook.
        }
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Estudiantes</span>
                <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Agregar estudiantes</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                    {className ? `Quedan matriculados en ${className}.` : "Ingresa los datos del estudiante."}
                </DialogDescription>
            </DialogHeader>

            {classId && (
                <Tabs value={mode} onValueChange={(v) => setMode(v as "one" | "paste")} className="px-2">
                    <TabsList className="w-full">
                        <TabsTrigger value="one">Uno a uno</TabsTrigger>
                        <TabsTrigger value="paste">Pegar lista</TabsTrigger>
                    </TabsList>
                </Tabs>
            )}

            {mode === "paste" && classId ? (
                <div className="min-h-0 flex-1 overflow-y-auto px-2">
                    <ClassStudentsEmptyState claseId={classId} className={className ?? "la clase"} compact onRegistered={onClose} />
                </div>
            ) : (
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-4">

            <Tabs value={activeTab} onValueChange={setActiveTab} className="min-h-0 w-full flex-1 overflow-y-auto px-2 py-1">
                {isInstitutional && (
                    <TabsList className="mb-3 grid w-full grid-cols-3">
                        <TabsTrigger value="general" className="flex items-center gap-1.5 text-xs sm:text-sm">
                            <User className="size-3.5" />
                            <span>Datos Básicos</span>
                        </TabsTrigger>
                        <TabsTrigger value="guardian" className="flex items-center gap-1.5 text-xs sm:text-sm">
                            <Users className="size-3.5" />
                            <span>Contacto & Acudiente</span>
                        </TabsTrigger>
                        <TabsTrigger value="medical" className="flex items-center gap-1.5 text-xs sm:text-sm">
                            <HeartPulse className="size-3.5" />
                            <span>Salud & Notas</span>
                        </TabsTrigger>
                    </TabsList>
                )}

                {/* TAB 1: DATOS BÁSICOS */}
                <TabsContent value="general" className="space-y-4 focus-visible:outline-none py-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <Field>
                            <FieldLabel className="text-xs font-medium">
                                Nombres <span className="text-red-500">*</span>
                            </FieldLabel>
                            <Input
                                placeholder="Ej. Juan Andrés"
                                value={form.firstName}
                                onChange={(e) => handleChange("firstName", uppercaseInput(e.target))}
                                className={errors.firstName ? "border-red-500 focus-visible:ring-red-500" : ""}
                                autoFocus
                            />
                            {errors.firstName && (
                                <p className="text-[11px] text-red-500 mt-1">{errors.firstName}</p>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel className="text-xs font-medium">
                                Apellidos <span className="text-red-500">*</span>
                            </FieldLabel>
                            <Input
                                placeholder="Ej. Gómez Pérez"
                                value={form.lastName}
                                onChange={(e) => handleChange("lastName", uppercaseInput(e.target))}
                                className={errors.lastName ? "border-red-500 focus-visible:ring-red-500" : ""}
                            />
                            {errors.lastName && (
                                <p className="text-[11px] text-red-500 mt-1">{errors.lastName}</p>
                            )}
                        </Field>

                        {isInstitutional && (
                            <>
                                <Field>
                                    <FieldLabel className="text-xs font-medium">
                                        Tipo de documento
                                    </FieldLabel>
                                    <Select
                                        value={form.documentType}
                                        onValueChange={(val) => handleChange("documentType", val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona tipo de documento" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {DOCUMENT_TYPES.map((dt) => (
                                                <SelectItem key={dt.value} value={dt.value}>
                                                    {dt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>

                                <Field>
                                    <FieldLabel className="text-xs font-medium">
                                        Número de documento
                                    </FieldLabel>
                                    <Input
                                        placeholder="Ej. 1020304050"
                                        value={form.documentNumber}
                                        onChange={(e) => handleChange("documentNumber", e.target.value)}
                                    />
                                </Field>

                            </>
                        )}

                        {isInstitutional && (
                            <div className="sm:col-span-2">
                            <StudentCodeInputWithOnboarding
                                value={form.studentCode}
                                onChange={(val) => handleChange("studentCode", val)}
                                error={errors.studentCode}
                                onErrorClear={() => {
                                    if (errors.studentCode) {
                                        setErrors((prev) => {
                                            const updated = { ...prev }
                                            delete updated.studentCode
                                            return updated
                                        })
                                    }
                                }}
                            />
                        </div>
                        )}

                        <Field>
                            <FieldLabel className="text-xs font-medium">
                                Correo electrónico del estudiante
                            </FieldLabel>
                            <Input
                                type="email"
                                placeholder={isInstitutional ? "estudiante@colegio.edu.co" : "estudiante@correo.com"}
                                value={form.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        </Field>

                        {isInstitutional ? (
                            <>
                                <Field>
                                    <FieldLabel className="text-xs font-medium">
                                        Fecha de nacimiento
                                    </FieldLabel>
                                    <Input
                                        type="date"
                                        value={form.birthDate}
                                        onChange={(e) => handleChange("birthDate", e.target.value)}
                                    />
                                </Field>

                                <Field>
                                    <FieldLabel className="text-xs font-medium">
                                        Género
                                    </FieldLabel>
                                    <Select
                                        value={form.gender}
                                        onValueChange={(val) => handleChange("gender", val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona género" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {GENDER_OPTIONS.map((g) => (
                                                <SelectItem key={g.value} value={g.value}>
                                                    {g.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </>
                        ) : (
                            <Field className="sm:col-span-2">
                                <FieldLabel className="text-xs font-medium">
                                    Observaciones
                                </FieldLabel>
                                <Textarea
                                    placeholder="Comentarios adicionales sobre el estudiante..."
                                    rows={3}
                                    value={form.generalObservations}
                                    onChange={(e) => handleChange("generalObservations", e.target.value)}
                                />
                            </Field>
                        )}
                    </div>
                </TabsContent>

                {/* TAB 2: CONTACTO & ACUDIENTE */}
                <TabsContent value="guardian" className="space-y-4 focus-visible:outline-none py-1">
                    {/* Ubicación */}
                    <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                            <MapPin className="size-3.5" /> Ubicación y Residencia
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Dirección de residencia
                                </FieldLabel>
                                <Input
                                    placeholder="Ej. Calle 45 # 12-34"
                                    value={form.address}
                                    onChange={(e) => handleChange("address", e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Ciudad
                                </FieldLabel>
                                <Input
                                    placeholder="Ej. Bogotá / Medellín"
                                    value={form.city}
                                    onChange={(e) => handleChange("city", e.target.value)}
                                />
                            </Field>
                        </div>
                    </div>

                    {/* Acudiente */}
                    <div className="pt-2 border-t">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                            <Users className="size-3.5" /> Acudiente o Representante Legal
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Nombre del acudiente
                                </FieldLabel>
                                <Input
                                    placeholder="Ej. María Elena Pérez"
                                    value={form.guardianName}
                                    onChange={(e) => handleChange("guardianName", e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Parentesco
                                </FieldLabel>
                                <Input
                                    placeholder="Ej. Madre, Padre, Tutor legal"
                                    value={form.guardianRelationship}
                                    onChange={(e) => handleChange("guardianRelationship", e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Teléfono del acudiente
                                </FieldLabel>
                                <Input
                                    type="tel"
                                    placeholder="Ej. 300 123 4567"
                                    value={form.guardianPhone}
                                    onChange={(e) => handleChange("guardianPhone", e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Correo del acudiente
                                </FieldLabel>
                                <Input
                                    type="email"
                                    placeholder="acudiente@correo.com"
                                    value={form.guardianEmail}
                                    onChange={(e) => handleChange("guardianEmail", e.target.value)}
                                />
                            </Field>
                        </div>
                    </div>

                    {/* Contacto de Emergencia */}
                    <div className="pt-2 border-t">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                            <ShieldAlert className="size-3.5" /> Contacto de Emergencia
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Nombre de contacto
                                </FieldLabel>
                                <Input
                                    placeholder="Ej. Carlos Mario Gómez"
                                    value={form.emergencyContactName}
                                    onChange={(e) => handleChange("emergencyContactName", e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel className="text-xs font-medium">
                                    Teléfono de emergencia
                                </FieldLabel>
                                <Input
                                    type="tel"
                                    placeholder="Ej. 310 987 6543"
                                    value={form.emergencyContactPhone}
                                    onChange={(e) => handleChange("emergencyContactPhone", e.target.value)}
                                />
                            </Field>
                        </div>
                    </div>
                </TabsContent>

                {/* TAB 3: SALUD & NOTAS */}
                <TabsContent value="medical" className="space-y-4 focus-visible:outline-none py-1">
                    <Field>
                        <FieldLabel className="text-xs font-medium">
                            Grupo sanguíneo y factor RH
                        </FieldLabel>
                        <Select
                            value={form.bloodType}
                            onValueChange={(val) => handleChange("bloodType", val)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona tipo de sangre" />
                            </SelectTrigger>
                            <SelectContent>
                                {BLOOD_TYPES.map((bt) => (
                                    <SelectItem key={bt} value={bt}>
                                        {bt}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>

                    <Field>
                        <FieldLabel className="text-xs font-medium">
                            Notas médicas / Alergias / Condiciones
                        </FieldLabel>
                        <Textarea
                            placeholder="Alergias a medicamentos, condiciones crónicas, restricciones alimenticias, etc."
                            rows={3}
                            value={form.medicalNotes}
                            onChange={(e) => handleChange("medicalNotes", e.target.value)}
                        />
                    </Field>

                    <Field>
                        <FieldLabel className="text-xs font-medium">
                            Observaciones generales
                        </FieldLabel>
                        <Textarea
                            placeholder="Comentarios adicionales sobre el estudiante..."
                            rows={3}
                            value={form.generalObservations}
                            onChange={(e) => handleChange("generalObservations", e.target.value)}
                        />
                    </Field>
                </TabsContent>
            </Tabs>

            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={createStudentMutation.isPending}
                >
                    Cancelar
                </Button>

                <Button
                    type="submit"
                    disabled={createStudentMutation.isPending}
                    className="gap-2"
                >
                    {createStudentMutation.isPending ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Guardando...</span>
                        </>
                    ) : (
                        <>
                            <span>Registrar estudiante</span>
                        </>
                    )}
                </Button>
            </DialogFooter>
        </form>
            )}
        </div>
    )
}