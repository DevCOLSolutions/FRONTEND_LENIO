"use client"

import React, { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Estudiante, UpdateStudentPayload } from "@/types/student"
import { useUpdateStudent } from "@/hooks/students/use-update-student"
import { getNextStudentCode } from "@/hooks/students/use-next-student-code"
import { User, CreditCard, ShieldAlert, HeartPulse, Loader2, Sparkles, Wand2, AlertCircle } from "lucide-react"
import { uppercaseInput } from "@/lib/uppercase-input"
import { studentNotices } from "@/lib/student-notices"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"

interface EditStudentModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    estudiante: Estudiante | null
    claseId?: string
}

export const DOCUMENT_TYPES = [
    { value: "0", label: "Ninguno / Sin documento" },
    { value: "1", label: "Registro Civil (RC)" },
    { value: "2", label: "Tarjeta de Identidad (TI)" },
    { value: "3", label: "Cédula de Ciudadanía (CC)" },
    { value: "4", label: "Cédula de Extranjería (CE)" },
    { value: "5", label: "Pasaporte" },
    { value: "6", label: "Permiso Especial de Permanencia (PEP)" },
    { value: "7", label: "Otro documento" },
]

export const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]

export function EditStudentModal({
    open,
    onOpenChange,
    estudiante,
    claseId,
}: EditStudentModalProps) {
    const updateMutation = useUpdateStudent()
    // En un espacio personal no se piden datos de colegio: documento, acudiente, salud ni residencia
    const isInstitutional = useIsInstitutionalWorkspace()

    const [activeTab, setActiveTab] = useState("personal")
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [studentCode, setStudentCode] = useState("")
    const [email, setEmail] = useState("")
    const [gender, setGender] = useState("M")
    const [birthDate, setBirthDate] = useState("")
    const [address, setAddress] = useState("")
    const [city, setCity] = useState("")

    const [documentType, setDocumentType] = useState("2")
    const [documentNumber, setDocumentNumber] = useState("")

    const [guardianName, setGuardianName] = useState("")
    const [guardianEmail, setGuardianEmail] = useState("")
    const [guardianPhone, setGuardianPhone] = useState("")
    const [guardianRelationship, setGuardianRelationship] = useState("Padre")
    const [emergencyContactName, setEmergencyContactName] = useState("")
    const [emergencyContactPhone, setEmergencyContactPhone] = useState("")

    const [bloodType, setBloodType] = useState("O+")
    const [medicalNotes, setMedicalNotes] = useState("")
    const [generalObservations, setGeneralObservations] = useState("")
    const [isActive, setIsActive] = useState(true)
    const [isFetchingNextCode, setIsFetchingNextCode] = useState(false)

    const [errors, setErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (!estudiante) return

        setFirstName((estudiante.nombre || "").toUpperCase())
        setLastName((estudiante.apellido || "").toUpperCase())
        setStudentCode(estudiante.codigo || "")
        setEmail(estudiante.email || "")
        setGender(estudiante.gender || "M")
        setBirthDate(estudiante.birthDate ? (estudiante.birthDate.split("T")[0] ?? "") : "")
        setAddress(estudiante.address || "")
        setCity(estudiante.city || "")

        const docTypeVal = estudiante.documentType !== undefined && estudiante.documentType !== null
            ? String(estudiante.documentType)
            : "2"
        setDocumentType(docTypeVal)
        setDocumentNumber(estudiante.documentNumber || "")

        setGuardianName(estudiante.guardianName || "")
        setGuardianEmail(estudiante.guardianEmail || "")
        setGuardianPhone(estudiante.guardianPhone || "")
        setGuardianRelationship(estudiante.guardianRelationship || "Padre")
        setEmergencyContactName(estudiante.emergencyContactName || "")
        setEmergencyContactPhone(estudiante.emergencyContactPhone || "")

        setBloodType(estudiante.bloodType || "O+")
        setMedicalNotes(estudiante.medicalNotes || "")
        setGeneralObservations(estudiante.generalObservations || estudiante.classObservations || "")
        setIsActive(estudiante.isActive !== undefined ? estudiante.isActive : estudiante.status !== "Inactive")
        setErrors({})
        setActiveTab("personal")
    }, [estudiante, open])

    const handleAssignNextCode = async () => {
        try {
            setIsFetchingNextCode(true)
            const data = await getNextStudentCode()
            if (data?.nextStudentCode) {
                setStudentCode(data.nextStudentCode)
                setErrors((prev) => {
                    const next = { ...prev }
                    delete next.studentCode
                    return next
                })
                studentNotices.codeSuggested(data.nextStudentCode)
            }
        } catch {
            studentNotices.codeFetchFailed()
        } finally {
            setIsFetchingNextCode(false)
        }
    }

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {}
        if (!firstName.trim()) newErrors.firstName = "El nombre es obligatorio."
        if (!lastName.trim()) newErrors.lastName = "El apellido es obligatorio."
        if (isInstitutional && !studentCode.trim()) {
            newErrors.studentCode = "El estudiante no puede quedarse sin código."
        }
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!estudiante) return
        if (!validate()) {
            if (isInstitutional && !studentCode.trim()) {
                studentNotices.codeRequired()
            }
            setActiveTab("personal")
            return
        }

        const studentId = estudiante.id || estudiante.studentId || estudiante.nanoId
        if (!studentId) return

        const payload: UpdateStudentPayload = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            studentCode: studentCode.trim().toUpperCase(),
            email: email.trim() || null,
            documentType: parseInt(documentType, 10) || 0,
            documentNumber: documentNumber.trim() || null,
            birthDate: birthDate ? birthDate : null,
            gender: gender || null,
            address: address.trim() || null,
            city: city.trim() || null,
            guardianName: guardianName.trim() || null,
            guardianEmail: guardianEmail.trim() || null,
            guardianPhone: guardianPhone.trim() || null,
            guardianRelationship: guardianRelationship.trim() || null,
            emergencyContactName: emergencyContactName.trim() || null,
            emergencyContactPhone: emergencyContactPhone.trim() || null,
            bloodType: bloodType || null,
            medicalNotes: medicalNotes.trim() || null,
            generalObservations: generalObservations.trim() || null,
            isActive: isActive,
        }

        // Lo que no se muestra se devuelve tal como estaba, sin rellenarlo con valores por defecto
        if (!isInstitutional) {
            Object.assign(payload, {
                studentCode: estudiante.codigo ?? "",
                documentType: Number(estudiante.documentType) || 0,
                documentNumber: estudiante.documentNumber ?? null,
                birthDate: estudiante.birthDate ?? null,
                gender: estudiante.gender ?? null,
                address: estudiante.address ?? null,
                city: estudiante.city ?? null,
                guardianName: estudiante.guardianName ?? null,
                guardianEmail: estudiante.guardianEmail ?? null,
                guardianPhone: estudiante.guardianPhone ?? null,
                guardianRelationship: estudiante.guardianRelationship ?? null,
                emergencyContactName: estudiante.emergencyContactName ?? null,
                emergencyContactPhone: estudiante.emergencyContactPhone ?? null,
                bloodType: estudiante.bloodType ?? null,
                medicalNotes: estudiante.medicalNotes ?? null,
            })
        }

        try {
            await updateMutation.mutateAsync({
                studentId,
                payload,
                claseId: claseId ?? estudiante.claseId,
            })
            onOpenChange(false)
        } catch (error: any) {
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
                setActiveTab("personal")
            }
        }
    }

    if (!estudiante) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[min(40rem,90vh)] flex-col gap-4 rounded-2xl bg-popover sm:max-w-2xl">
                <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col gap-4">
                    <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                        <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Estudiantes</span>
                        <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Editar datos</DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground">
                            {[estudiante.nombre, estudiante.apellido].filter(Boolean).join(" ")}
                        </DialogDescription>
                    </DialogHeader>

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                        {isInstitutional && (
                            <div className="">
                                <TabsList className="w-full">
                                    <TabsTrigger
                                        value="personal"
                                        className=""
                                    >
                                        <User className="size-3.5" />
                                        <span>Datos Personales</span>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="identity"
                                        className=""
                                    >
                                        <CreditCard className="size-3.5" />
                                        <span>Documento</span>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="guardian"
                                        className=""
                                    >
                                        <ShieldAlert className="size-3.5" />
                                        <span>Acudiente / Contacto</span>
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="medical"
                                        className=""
                                    >
                                        <HeartPulse className="size-3.5" />
                                        <span>Ficha Médica</span>
                                    </TabsTrigger>
                                </TabsList>
                            </div>
                        )}

                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2 py-1">
                            {/* PESTAÑA 1: DATOS PERSONALES */}
                            <TabsContent value="personal" className="m-0 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="firstName" className="text-xs font-medium">
                                            Nombres <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="firstName"
                                            value={firstName}
                                            onChange={(e) => setFirstName(uppercaseInput(e.target))}
                                            placeholder="Ej. Juan Carlos"
                                            className={errors.firstName ? "border-destructive" : ""}
                                        />
                                        {errors.firstName && (
                                            <p className="text-[11px] text-destructive">{errors.firstName}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="lastName" className="text-xs font-medium">
                                            Apellidos <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="lastName"
                                            value={lastName}
                                            onChange={(e) => setLastName(uppercaseInput(e.target))}
                                            placeholder="Ej. Pérez Gómez"
                                            className={errors.lastName ? "border-destructive" : ""}
                                        />
                                        {errors.lastName && (
                                            <p className="text-[11px] text-destructive">{errors.lastName}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {isInstitutional && (
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <Label htmlFor="studentCode" className="text-xs font-medium">
                                                    Código de Estudiante <span className="text-destructive">*</span>
                                                </Label>
                                                <button
                                                    type="button"
                                                    onClick={handleAssignNextCode}
                                                    disabled={isFetchingNextCode}
                                                    className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer font-normal"
                                                    title="Regenerar / Siguiente código"
                                                >
                                                    {isFetchingNextCode ? (
                                                        <Loader2 className="size-3 animate-spin" />
                                                    ) : (
                                                        <Wand2 className="size-3 text-amber-500" />
                                                    )}
                                                    <span>Siguiente código</span>
                                                </button>
                                            </div>
                                            <div className="relative flex items-center">
                                                <Input
                                                    id="studentCode"
                                                    value={studentCode}
                                                    onChange={(e) => {
                                                        const val = uppercaseInput(e.target)
                                                        setStudentCode(val)
                                                        if (!val.trim()) {
                                                            setErrors((prev) => ({
                                                                ...prev,
                                                                studentCode: "El estudiante no puede quedarse sin código.",
                                                            }))
                                                        } else if (errors.studentCode) {
                                                            setErrors((prev) => {
                                                                const next = { ...prev }
                                                                delete next.studentCode
                                                                return next
                                                            })
                                                        }
                                                    }}
                                                    placeholder="Código del colegio"
                                                    className={`font-mono pr-9 ${errors.studentCode ? "border-destructive focus-visible:ring-destructive" : ""}`}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={handleAssignNextCode}
                                                    disabled={isFetchingNextCode}
                                                    className="absolute right-1 size-7 text-muted-foreground hover:text-foreground"
                                                    title="Regenerar / Siguiente código"
                                                >
                                                    {isFetchingNextCode ? (
                                                        <Loader2 className="size-3 animate-spin" />
                                                    ) : (
                                                        <Wand2 className="size-3.5 text-primary" />
                                                    )}
                                                </Button>
                                            </div>
                                            {errors.studentCode && (
                                                <p className="text-[11px] text-destructive leading-tight flex items-center gap-1 mt-1">
                                                    <AlertCircle className="size-3 shrink-0" />
                                                    <span>{errors.studentCode}</span>
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label htmlFor="email" className="text-xs font-medium">
                                            {isInstitutional ? "Correo institucional / personal" : "Correo"}
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder={isInstitutional ? "juan.perez@colegio.edu.co" : "juan.perez@correo.com"}
                                        />
                                    </div>
                                </div>

                                {isInstitutional ? (
                                    <>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="gender" className="text-xs font-medium">
                                                    Género
                                                </Label>
                                                <Select value={gender} onValueChange={setGender}>
                                                    <SelectTrigger id="gender">
                                                        <SelectValue placeholder="Selecciona género" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="M">Masculino (M)</SelectItem>
                                                        <SelectItem value="F">Femenino (F)</SelectItem>
                                                        <SelectItem value="Otro">Otro / No binario</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="birthDate" className="text-xs font-medium">
                                                    Fecha de nacimiento
                                                </Label>
                                                <Input
                                                    id="birthDate"
                                                    type="date"
                                                    value={birthDate}
                                                    onChange={(e) => setBirthDate(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="address" className="text-xs font-medium">
                                                    Dirección residencial
                                                </Label>
                                                <Input
                                                    id="address"
                                                    value={address}
                                                    onChange={(e) => setAddress(e.target.value)}
                                                    placeholder="Ej. Calle 45 # 12-34"
                                                />
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="city" className="text-xs font-medium">
                                                    Ciudad
                                                </Label>
                                                <Input
                                                    id="city"
                                                    value={city}
                                                    onChange={(e) => setCity(e.target.value)}
                                                    placeholder="Ej. Bogotá"
                                                />
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="generalObservations" className="text-xs font-medium">
                                            Observaciones
                                        </Label>
                                        <textarea
                                            id="generalObservations"
                                            value={generalObservations}
                                            onChange={(e) => setGeneralObservations(e.target.value)}
                                            placeholder="Ej. Excelente participación en actividades grupales..."
                                            rows={4}
                                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        />
                                    </div>
                                )}
                            </TabsContent>

                            {/* PESTAÑA 2: DOCUMENTO DE IDENTIDAD */}
                            <TabsContent value="identity" className="m-0 space-y-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="documentType" className="text-xs font-medium">
                                        Tipo de documento
                                    </Label>
                                    <Select value={documentType} onValueChange={setDocumentType}>
                                        <SelectTrigger id="documentType">
                                            <SelectValue placeholder="Selecciona el tipo de documento" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {DOCUMENT_TYPES.map((dt) => (
                                                <SelectItem key={dt.value} value={dt.value}>
                                                    {dt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="documentNumber" className="text-xs font-medium">
                                        Número de documento
                                    </Label>
                                    <Input
                                        id="documentNumber"
                                        value={documentNumber}
                                        onChange={(e) => setDocumentNumber(e.target.value)}
                                        placeholder="Ej. 1002345678"
                                    />
                                </div>
                            </TabsContent>

                            {/* PESTAÑA 3: ACUDIENTE Y CONTACTO */}
                            <TabsContent value="guardian" className="m-0 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="guardianName" className="text-xs font-medium">
                                            Nombre del acudiente / representante
                                        </Label>
                                        <Input
                                            id="guardianName"
                                            value={guardianName}
                                            onChange={(e) => setGuardianName(e.target.value)}
                                            placeholder="Ej. Carlos Pérez"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="guardianRelationship" className="text-xs font-medium">
                                            Parentesco
                                        </Label>
                                        <Input
                                            id="guardianRelationship"
                                            value={guardianRelationship}
                                            onChange={(e) => setGuardianRelationship(e.target.value)}
                                            placeholder="Ej. Padre, Madre, Tutor"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="guardianPhone" className="text-xs font-medium">
                                            Teléfono del acudiente
                                        </Label>
                                        <Input
                                            id="guardianPhone"
                                            value={guardianPhone}
                                            onChange={(e) => setGuardianPhone(e.target.value)}
                                            placeholder="Ej. +57 300 1234567"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="guardianEmail" className="text-xs font-medium">
                                            Correo del acudiente
                                        </Label>
                                        <Input
                                            id="guardianEmail"
                                            type="email"
                                            value={guardianEmail}
                                            onChange={(e) => setGuardianEmail(e.target.value)}
                                            placeholder="carlos.perez@email.com"
                                        />
                                    </div>
                                </div>

                                <div className="pt-2 border-t space-y-3">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Contacto de emergencia alterno
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="emergencyContactName" className="text-xs font-medium">
                                                Nombre de contacto
                                            </Label>
                                            <Input
                                                id="emergencyContactName"
                                                value={emergencyContactName}
                                                onChange={(e) => setEmergencyContactName(e.target.value)}
                                                placeholder="Ej. María Gómez"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="emergencyContactPhone" className="text-xs font-medium">
                                                Teléfono de emergencia
                                            </Label>
                                            <Input
                                                id="emergencyContactPhone"
                                                value={emergencyContactPhone}
                                                onChange={(e) => setEmergencyContactPhone(e.target.value)}
                                                placeholder="Ej. +57 310 9876543"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            {/* PESTAÑA 4: FICHA MÉDICA Y NOTAS */}
                            <TabsContent value="medical" className="m-0 space-y-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="bloodType" className="text-xs font-medium">
                                        Grupo Sanguíneo y Factor RH
                                    </Label>
                                    <Select value={bloodType} onValueChange={setBloodType}>
                                        <SelectTrigger id="bloodType" className="w-40">
                                            <SelectValue placeholder="Tipo de sangre" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {BLOOD_TYPES.map((bt) => (
                                                <SelectItem key={bt} value={bt}>
                                                    {bt}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="medicalNotes" className="text-xs font-medium">
                                        Condiciones médicas o alergias
                                    </Label>
                                    <textarea
                                        id="medicalNotes"
                                        value={medicalNotes}
                                        onChange={(e) => setMedicalNotes(e.target.value)}
                                        placeholder="Ej. Alérgico al maní y a la penicilina..."
                                        rows={3}
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="generalObservations" className="text-xs font-medium">
                                        Observaciones generales o pedagógicas
                                    </Label>
                                    <textarea
                                        id="generalObservations"
                                        value={generalObservations}
                                        onChange={(e) => setGeneralObservations(e.target.value)}
                                        placeholder="Ej. Excelente participación en actividades grupales..."
                                        rows={3}
                                        className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                </div>
                            </TabsContent>
                            {activeTab === "personal" && (
                                <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3">
                                    <div>
                                        <p className="text-sm font-medium">Estado</p>
                                        <p className="text-xs text-muted-foreground">Un inactivo sigue en la clase y conserva sus notas.</p>
                                    </div>
                                    {/* Selector y no interruptor: el Switch dentro de un formulario dispara "flushSync" al cambiar */}
                                    <Tabs value={isActive ? "active" : "inactive"} onValueChange={(v) => setIsActive(v === "active")}>
                                        <TabsList aria-label="Estado del estudiante">
                                            <TabsTrigger value="active">Activo</TabsTrigger>
                                            <TabsTrigger value="inactive">Inactivo</TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </div>
                            )}
                        </div>
                    </Tabs>

                    <DialogFooter className="">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={updateMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={updateMutation.isPending || (isInstitutional && !studentCode.trim())}
                            >
                            {updateMutation.isPending ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    <span>Guardando...</span>
                                </>
                            ) : (
                                "Guardar cambios"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
