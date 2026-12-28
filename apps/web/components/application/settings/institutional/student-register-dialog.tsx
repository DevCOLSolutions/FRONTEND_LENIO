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
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    User,
    HeartPulse,
    School,
    Loader2,
    Shield,
    RefreshCw,
    Check,
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import {
    StudentDocumentType,
    RegisterStudentPayload,
    CourseGroup,
} from "@/types/academic-hierarchy"
import { useRegisterStudent } from "@/hooks/academic/use-academic-hierarchy"
import { useNextStudentCode } from "@/hooks/students/use-next-student-code"
import { useQueryClient } from "@tanstack/react-query"
import { StudentCodeConsecutiveConfig } from "@/hooks/students/use-student-code-consecutive"
import { ApiError } from "@/lib/api"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

interface StudentRegisterDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    nextCode?: string
    consecutiveConfig?: StudentCodeConsecutiveConfig
    onAdvanceConsecutive?: () => void
    academicYear?: number
    courseGroups?: CourseGroup[]
}

const DOCUMENT_TYPES: { value: StudentDocumentType; label: string }[] = [
    { value: "TarjetaIdentidad", label: "T.I. - Tarjeta de Identidad" },
    { value: "RegistroCivil", label: "R.C. - Registro Civil" },
    { value: "CedulaCiudadania", label: "C.C. - Cédula de Ciudadanía" },
    { value: "CedulaExtranjeria", label: "C.E. - Cédula de Extranjería" },
    { value: "Pasaporte", label: "PAS - Pasaporte" },
    { value: "None", label: "Sin documento oficial" },
]

export function StudentRegisterDialog({
    open,
    onOpenChange,
    nextCode,
    consecutiveConfig,
    onAdvanceConsecutive,
    academicYear,
    courseGroups = [],
}: StudentRegisterDialogProps) {
    const { label: yearLabel } = useSchoolYear()
    const queryClient = useQueryClient()
    const registerStudentMutation = useRegisterStudent()
    const {
        nextStudentCode: backendNextCode,
        isLoading: isLoadingNextCode,
        isFetching: isFetchingNextCode,
        refetch: refetchNextCode,
    } = useNextStudentCode()
    const [isRefreshingCode, setIsRefreshingCode] = useState(false)

    const [tab, setTab] = useState<"identity" | "family" | "location" | "health" | "enrollment">("identity")

    // Pestaña 1: Identidad
    const [firstName, setFirstName] = useState("")
    const [middleName, setMiddleName] = useState("")
    const [lastName, setLastName] = useState("")
    const [secondSurname, setSecondSurname] = useState("")
    const [studentCode, setStudentCode] = useState("")
    const [studentCodeError, setStudentCodeError] = useState<string | null>(null)
    const [docType, setDocType] = useState<StudentDocumentType>("TarjetaIdentidad")
    const [docNumber, setDocNumber] = useState("")
    const [docIssueLocation, setDocIssueLocation] = useState("")
    const [docIssueDate, setDocIssueDate] = useState("")
    const [birthDate, setBirthDate] = useState("")
    const [birthLocation, setBirthLocation] = useState("")
    const [gender, setGender] = useState("Femenino")
    const [nationality, setNationality] = useState("Colombiana")
    const [bloodType, setBloodType] = useState("O+")
    const [rhFactor, setRhFactor] = useState("+")

    // Pestaña 2: Núcleo Familiar
    // Acudiente / Tutor
    const [guardianName, setGuardianName] = useState("")
    const [guardianRelationship, setGuardianRelationship] = useState("Madre")
    const [guardianDocType, setGuardianDocType] = useState<StudentDocumentType>("CedulaCiudadania")
    const [guardianDocNumber, setGuardianDocNumber] = useState("")
    const [guardianPhone, setGuardianPhone] = useState("")
    const [guardianEmail, setGuardianEmail] = useState("")
    const [guardianAddress, setGuardianAddress] = useState("")
    const [guardianOccupation, setGuardianOccupation] = useState("")
    // Padre
    const [fatherName, setFatherName] = useState("")
    const [fatherDocType, setFatherDocType] = useState<StudentDocumentType>("CedulaCiudadania")
    const [fatherDocNumber, setFatherDocNumber] = useState("")
    const [fatherPhone, setFatherPhone] = useState("")
    const [fatherEmail, setFatherEmail] = useState("")
    const [fatherOccupation, setFatherOccupation] = useState("")
    // Madre
    const [motherName, setMotherName] = useState("")
    const [motherDocType, setMotherDocType] = useState<StudentDocumentType>("CedulaCiudadania")
    const [motherDocNumber, setMotherDocNumber] = useState("")
    const [motherPhone, setMotherPhone] = useState("")
    const [motherEmail, setMotherEmail] = useState("")
    const [motherOccupation, setMotherOccupation] = useState("")

    // Pestaña 3: Residencia y Emergencia
    const [email, setEmail] = useState("")
    const [address, setAddress] = useState("")
    const [city, setCity] = useState("")
    const [neighborhood, setNeighborhood] = useState("")
    const [stratum, setStratum] = useState<string>("3")
    const [residenceZone, setResidenceZone] = useState("Urbana")
    // Contacto Emergencia 1
    const [emergencyContactName, setEmergencyContactName] = useState("")
    const [emergencyContactPhone, setEmergencyContactPhone] = useState("")
    const [emergencyContactRelationship, setEmergencyContactRelationship] = useState("Madre")
    // Contacto Emergencia 2
    const [secondaryEmergencyContactName, setSecondaryEmergencyContactName] = useState("")
    const [secondaryEmergencyContactPhone, setSecondaryEmergencyContactPhone] = useState("")
    const [secondaryEmergencyContactRelationship, setSecondaryEmergencyContactRelationship] = useState("Padre")

    // Pestaña 4: Salud, Inclusión (PIAR) y SIMAT
    const [healthProvider, setHealthProvider] = useState("")
    const [healthAffiliationRegime, setHealthAffiliationRegime] = useState("Contributivo")
    const [disabilityType, setDisabilityType] = useState("")
    const [hasPiar, setHasPiar] = useState(false)
    const [simatCode, setSimatCode] = useState("")
    const [medicalNotes, setMedicalNotes] = useState("")
    const [generalObservations, setGeneralObservations] = useState("")

    // Pestaña 5: Matrícula Directa
    const [targetCourseId, setTargetCourseId] = useState("")
    const [enrollmentDate, setEnrollmentDate] = useState(() => new Date().toISOString().slice(0, 10))
    const [enrollmentNumber, setEnrollmentNumber] = useState("")

    // Inicializar código consultando inmediatamente al backend al abrir el modal
    useEffect(() => {
        if (open) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Reset de estado interno al abrir el modal de registro
            setStudentCodeError(null)
            setTab("identity")

            refetchNextCode().then((res) => {
                if (res.data?.nextStudentCode) {
                    setStudentCode(res.data.nextStudentCode)
                } else if (backendNextCode) {
                    setStudentCode(backendNextCode)
                } else if (nextCode) {
                    setStudentCode(nextCode)
                }
            }).catch(() => {
                if (backendNextCode) {
                    setStudentCode(backendNextCode)
                } else if (nextCode) {
                    setStudentCode(nextCode)
                }
            })
        }
    }, [open, refetchNextCode, backendNextCode, nextCode])

    // Sincronizar automáticamente si el backend responde con el siguiente código y el campo está vacío
    useEffect(() => {
        if (open && !studentCode && backendNextCode) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincronizar el correlativo si el backend responde con el campo vacío
            setStudentCode(backendNextCode)
        }
    }, [open, studentCode, backendNextCode])

    const handleRefreshNextCode = async () => {
        try {
            setIsRefreshingCode(true)
            const res = await refetchNextCode()
            if (res.data?.nextStudentCode) {
                setStudentCode(res.data.nextStudentCode)
                setStudentCodeError(null)
                sileo.info({
                    title: "Código sincronizado",
                    description: `Siguiente correlativo del backend: ${res.data.nextStudentCode}`,
                })
            }
        } catch {
            sileo.error({
                title: "Error",
                description: "No fue posible consultar el siguiente código desde el backend.",
            })
        } finally {
            setIsRefreshingCode(false)
        }
    }

    const resetForm = () => {
        setFirstName("")
        setMiddleName("")
        setLastName("")
        setSecondSurname("")
        setStudentCode("")
        setStudentCodeError(null)
        setDocType("TarjetaIdentidad")
        setDocNumber("")
        setDocIssueLocation("")
        setDocIssueDate("")
        setBirthDate("")
        setBirthLocation("")
        setGender("Femenino")
        setNationality("Colombiana")
        setBloodType("O+")
        setRhFactor("+")

        setGuardianName("")
        setGuardianRelationship("Madre")
        setGuardianDocType("CedulaCiudadania")
        setGuardianDocNumber("")
        setGuardianPhone("")
        setGuardianEmail("")
        setGuardianAddress("")
        setGuardianOccupation("")

        setFatherName("")
        setFatherDocType("CedulaCiudadania")
        setFatherDocNumber("")
        setFatherPhone("")
        setFatherEmail("")
        setFatherOccupation("")

        setMotherName("")
        setMotherDocType("CedulaCiudadania")
        setMotherDocNumber("")
        setMotherPhone("")
        setMotherEmail("")
        setMotherOccupation("")

        setEmail("")
        setAddress("")
        setCity("")
        setNeighborhood("")
        setStratum("3")
        setResidenceZone("Urbana")

        setEmergencyContactName("")
        setEmergencyContactPhone("")
        setEmergencyContactRelationship("Madre")
        setSecondaryEmergencyContactName("")
        setSecondaryEmergencyContactPhone("")
        setSecondaryEmergencyContactRelationship("Padre")

        setHealthProvider("")
        setHealthAffiliationRegime("Contributivo")
        setDisabilityType("")
        setHasPiar(false)
        setSimatCode("")
        setMedicalNotes("")
        setGeneralObservations("")

        setTargetCourseId("")
        setEnrollmentDate(new Date().toISOString().slice(0, 10))
        setEnrollmentNumber("")
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!firstName.trim() || !lastName.trim()) {
            setTab("identity")
            sileo.error({
                title: "Campos obligatorios",
                description: "Nombres y apellidos del estudiante son requeridos.",
            })
            return
        }

        if (!studentCode.trim()) {
            setTab("identity")
            setStudentCodeError("El código de estudiante es obligatorio.")
            return
        }

        const payload: RegisterStudentPayload = {
            firstName: firstName.trim().toUpperCase(),
            middleName: middleName.trim().toUpperCase() || undefined,
            lastName: lastName.trim().toUpperCase(),
            secondSurname: secondSurname.trim().toUpperCase() || undefined,
            studentCode: studentCode.trim().toUpperCase(),
            documentType: docType,
            documentNumber: docNumber.trim() || undefined,
            documentIssueLocation: docIssueLocation.trim() || undefined,
            documentIssueDate: docIssueDate || undefined,
            birthDate: birthDate || undefined,
            birthLocation: birthLocation.trim() || undefined,
            gender: gender || undefined,
            nationality: nationality.trim() || undefined,
            bloodType: bloodType || undefined,
            rhFactor: rhFactor || undefined,
            email: email.trim() || undefined,
            address: address.trim() || undefined,
            city: city.trim() || undefined,
            neighborhood: neighborhood.trim() || undefined,
            stratum: stratum ? Number(stratum) : undefined,
            residenceZone: residenceZone || undefined,

            // Padre
            fatherName: fatherName.trim() || undefined,
            fatherDocumentType: fatherName.trim() ? fatherDocType : undefined,
            fatherDocumentNumber: fatherDocNumber.trim() || undefined,
            fatherPhone: fatherPhone.trim() || undefined,
            fatherEmail: fatherEmail.trim() || undefined,
            fatherOccupation: fatherOccupation.trim() || undefined,

            // Madre
            motherName: motherName.trim() || undefined,
            motherDocumentType: motherName.trim() ? motherDocType : undefined,
            motherDocumentNumber: motherDocNumber.trim() || undefined,
            motherPhone: motherPhone.trim() || undefined,
            motherEmail: motherEmail.trim() || undefined,
            motherOccupation: motherOccupation.trim() || undefined,

            // Acudiente
            guardianName: guardianName.trim() || undefined,
            guardianRelationship: guardianRelationship.trim() || undefined,
            guardianDocumentType: guardianName.trim() ? guardianDocType : undefined,
            guardianDocumentNumber: guardianDocNumber.trim() || undefined,
            guardianPhone: guardianPhone.trim() || undefined,
            guardianEmail: guardianEmail.trim() || undefined,
            guardianAddress: guardianAddress.trim() || undefined,
            guardianOccupation: guardianOccupation.trim() || undefined,

            // Contactos Emergencia
            emergencyContactName: emergencyContactName.trim() || undefined,
            emergencyContactPhone: emergencyContactPhone.trim() || undefined,
            emergencyContactRelationship: emergencyContactRelationship.trim() || undefined,
            secondaryEmergencyContactName: secondaryEmergencyContactName.trim() || undefined,
            secondaryEmergencyContactPhone: secondaryEmergencyContactPhone.trim() || undefined,
            secondaryEmergencyContactRelationship: secondaryEmergencyContactRelationship.trim() || undefined,

            // Salud, PIAR, SIMAT
            healthProvider: healthProvider.trim() || undefined,
            healthAffiliationRegime: healthAffiliationRegime || undefined,
            disabilityType: disabilityType.trim() || undefined,
            hasPiar: hasPiar,
            simatCode: simatCode.trim() || undefined,
            medicalNotes: medicalNotes.trim() || undefined,
            generalObservations: generalObservations.trim() || undefined,

            // Matrícula inicial en año lectivo
            validateConsecutive: true,
            courseGroupPublicId: targetCourseId || undefined,
            enrollmentDate: targetCourseId ? enrollmentDate : undefined,
            enrollmentNumber: targetCourseId && enrollmentNumber.trim() ? enrollmentNumber.trim() : undefined,
        }

        try {
            setStudentCodeError(null)
            await registerStudentMutation.mutateAsync(payload)

            // Invalidar queries y refrescar el siguiente código correlativo desde el backend inmediatamente
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            refetchNextCode()

            if (consecutiveConfig?.autoAssign || (payload.studentCode && payload.studentCode.trim() === nextCode)) {
                onAdvanceConsecutive?.()
            }

            onOpenChange(false)
            resetForm()
        } catch (error: unknown) {
            const isConflict =
                error instanceof ApiError &&
                (error.status === 409 ||
                    error.detail?.includes("already exists") ||
                    error.message?.includes("already exists") ||
                    error.message?.includes("Conflict"))
            if (isConflict) {
                setTab("identity")
                setStudentCodeError("Este código ya está en uso por otro estudiante en este espacio de trabajo.")
            }
        }
    }

    const isIdentityMissing = !firstName.trim() || !lastName.trim() || !studentCode.trim()
    const isIdentityComplete = !isIdentityMissing

    const isFamilyMissing = !guardianName.trim() || !guardianPhone.trim()
    const isFamilyComplete = !isFamilyMissing

    const isLocationMissing = !emergencyContactName.trim() || !emergencyContactPhone.trim()
    const isLocationComplete = !isLocationMissing

    const isHealthMissing = !healthProvider.trim()
    const isHealthComplete = !isHealthMissing

    const isEnrollmentMissing = Boolean(targetCourseId && !enrollmentDate)
    const isEnrollmentComplete = Boolean(targetCourseId && enrollmentDate)

    const steps = [
        {
            id: "identity" as const,
            number: 1,
            title: "Identidad",
            shortDesc: "Datos y código",
            isMissing: isIdentityMissing,
            isComplete: isIdentityComplete,
        },
        {
            id: "family" as const,
            number: 2,
            title: "Núcleo Familiar",
            shortDesc: "Acudiente y padres",
            isMissing: isFamilyMissing,
            isComplete: isFamilyComplete,
        },
        {
            id: "location" as const,
            number: 3,
            title: "Residencia",
            shortDesc: "Ubicación y emergencias",
            isMissing: isLocationMissing,
            isComplete: isLocationComplete,
        },
        {
            id: "health" as const,
            number: 4,
            title: "Salud / PIAR",
            shortDesc: "EPS, SIMAT e inclusión",
            isMissing: isHealthMissing,
            isComplete: isHealthComplete,
        },
        {
            id: "enrollment" as const,
            number: 5,
            title: "Matrícula",
            shortDesc: "Asignación de salón",
            isMissing: isEnrollmentMissing,
            isComplete: isEnrollmentComplete,
        },
    ]

    const stepIds = steps.map((s) => s.id)
    const currentStepIndex = stepIds.indexOf(tab)
    const completedStepsCount = steps.filter((s) => s.isComplete).length

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-4xl w-[95vw] h-[85vh] max-h-[760px] p-0 gap-0 overflow-hidden flex flex-col border border-border bg-card">
                {/* Cabecera sin iconos en el nombre */}
                <DialogHeader className="px-6 py-4 border-b border-border text-left shrink-0">
                    <DialogTitle className="text-base font-semibold text-foreground">
                        Registrar Nuevo Estudiante
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Completa la ficha integral: identidad, núcleo familiar, salud, PIAR y matrícula para el año {yearLabel}.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 flex min-h-0 overflow-hidden">
                        {/* Sidebar vertical con indicador sutil de información pendiente */}
                        <aside className="w-56 shrink-0 border-r border-border bg-muted/20 p-3 flex flex-col justify-between overflow-y-auto">
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                                    Paso a paso
                                </div>
                                <div className="space-y-1">
                                    {steps.map((step) => (
                                        <button
                                            key={step.id}
                                            type="button"
                                            onClick={() => setTab(step.id)}
                                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer border ${
                                                tab === step.id
                                                    ? "bg-muted text-foreground font-medium border-border"
                                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border-transparent"
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div
                                                    className={`size-5 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 border ${
                                                        tab === step.id
                                                            ? "bg-primary text-primary-foreground border-primary"
                                                            : step.isComplete
                                                            ? "bg-muted/60 text-foreground border-border"
                                                            : "text-muted-foreground border-border"
                                                    }`}
                                                >
                                                    {step.isComplete ? <Check className="size-3" /> : step.number}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-medium truncate leading-tight">
                                                        {step.title}
                                                    </div>
                                                    <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                                                        {step.shortDesc}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Indicador sutil de información pendiente */}
                                            <div className="shrink-0 flex items-center pl-1">
                                                {step.isMissing && (
                                                    <span
                                                        className="size-1.5 rounded-full bg-amber-500/80 shrink-0"
                                                        title="Información requerida o pendiente en este paso"
                                                    />
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="p-2.5 rounded-lg border border-border bg-card/60 space-y-1 text-[11px]">
                                <div className="text-muted-foreground">Progreso general</div>
                                <div className="font-medium text-foreground">
                                    {completedStepsCount} de {steps.length} pasos completos
                                </div>
                            </div>
                        </aside>

                        {/* Contenido del paso activo */}
                        <main className="flex-1 min-w-0 overflow-y-auto p-5">
                            {/* Pestaña 1: Identidad del Estudiante */}
                            {tab === "identity" && (
                                <div className="space-y-4 text-xs">
                                    <div className="space-y-0.5 pb-2 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">Identificación del Estudiante</h3>
                                        <p className="text-xs text-muted-foreground">Ingresa los datos personales oficiales y código institucional único.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Primer Nombre *</Label>
                                            <Input
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                placeholder="Ej: SOFÍA"
                                                className=""
                                                required
                                                autoFocus
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Segundo Nombre</Label>
                                            <Input
                                                value={middleName}
                                                onChange={(e) => setMiddleName(e.target.value)}
                                                placeholder="Ej: VALENTINA"
                                                className=""
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Primer Apellido *</Label>
                                            <Input
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                placeholder="Ej: GÓMEZ"
                                                className=""
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Segundo Apellido</Label>
                                            <Input
                                                value={secondSurname}
                                                onChange={(e) => setSecondSurname(e.target.value)}
                                                placeholder="Ej: PÉREZ"
                                                className=""
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-xs font-medium">Código de Estudiante *</Label>
                                                <div className="flex items-center gap-1.5">
                                                    {(isLoadingNextCode || isFetchingNextCode || isRefreshingCode) ? (
                                                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                                            <Loader2 className="size-2.5 animate-spin text-primary" /> Backend
                                                        </span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={handleRefreshNextCode}
                                                            className="text-[10px] text-muted-foreground hover:text-primary flex items-center gap-1 cursor-pointer transition-colors"
                                                            title="Sincronizar el siguiente código correlativo desde el backend"
                                                        >
                                                            <RefreshCw className="size-2.5" />
                                                            <span>Actualizar backend</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="relative flex items-center">
                                                <Input
                                                    value={studentCode}
                                                    onChange={(e) => {
                                                        setStudentCode(e.target.value.toUpperCase())
                                                        setStudentCodeError(null)
                                                    }}
                                                    placeholder={backendNextCode || nextCode || "Ej: EST-0001"}
                                                    className={`font-mono uppercase pr-8 ${studentCodeError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                                                    required
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={handleRefreshNextCode}
                                                    disabled={isLoadingNextCode || isFetchingNextCode || isRefreshingCode}
                                                    className="absolute right-0.5 size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    title="Actualizar correlativo desde el backend"
                                                >
                                                    {(isLoadingNextCode || isFetchingNextCode || isRefreshingCode) ? (
                                                        <Loader2 className="size-3 animate-spin" />
                                                    ) : (
                                                        <RefreshCw className="size-3" />
                                                    )}
                                                </Button>
                                            </div>
                                            {studentCodeError && (
                                                <p className="text-[11px] text-destructive font-medium">{studentCodeError}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Tipo de Documento *</Label>
                                            <Select value={docType} onValueChange={(val: StudentDocumentType) => setDocType(val)}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {DOCUMENT_TYPES.map((d) => (
                                                        <SelectItem key={d.value} value={d.value} className="text-xs">
                                                            {d.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Número de Documento</Label>
                                            <Input
                                                value={docNumber}
                                                onChange={(e) => setDocNumber(e.target.value)}
                                                placeholder="Ej: 1025884912"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Lugar de Expedición</Label>
                                            <Input
                                                value={docIssueLocation}
                                                onChange={(e) => setDocIssueLocation(e.target.value)}
                                                placeholder="Ej: Bogotá, D.C."
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Fecha de Expedición</Label>
                                            <Input
                                                type="date"
                                                value={docIssueDate}
                                                onChange={(e) => setDocIssueDate(e.target.value)}
                                                className=""
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-4 gap-3">
                                        <div className="space-y-1.5 col-span-1">
                                            <Label className="text-xs font-medium">Fecha Nacimiento</Label>
                                            <Input
                                                type="date"
                                                value={birthDate}
                                                onChange={(e) => setBirthDate(e.target.value)}
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5 col-span-1">
                                            <Label className="text-xs font-medium">Lugar Nacimiento</Label>
                                            <Input
                                                value={birthLocation}
                                                onChange={(e) => setBirthLocation(e.target.value)}
                                                placeholder="Ej: Medellín"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5 col-span-1">
                                            <Label className="text-xs font-medium">Género</Label>
                                            <Select value={gender} onValueChange={setGender}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Femenino" className="text-xs">Femenino</SelectItem>
                                                    <SelectItem value="Masculino" className="text-xs">Masculino</SelectItem>
                                                    <SelectItem value="Otro" className="text-xs">Otro</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5 col-span-1">
                                            <Label className="text-xs font-medium">Nacionalidad</Label>
                                            <Input
                                                value={nationality}
                                                onChange={(e) => setNationality(e.target.value)}
                                                placeholder="Ej: Colombiana"
                                                className=""
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Grupo Sanguíneo y RH</Label>
                                            <Select value={bloodType} onValueChange={(val) => {
                                                setBloodType(val)
                                                setRhFactor(val.endsWith("-") ? "-" : "+")
                                            }}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((rh) => (
                                                        <SelectItem key={rh} value={rh} className="text-xs">
                                                            {rh}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Correo del Estudiante</Label>
                                            <Input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="estudiante@colegio.edu.co"
                                                className=""
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 2: Núcleo Familiar */}
                            {tab === "family" && (
                                <div className="space-y-4 text-xs">
                                    <div className="space-y-0.5 pb-2 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">Núcleo Familiar y Acudiente</h3>
                                        <p className="text-xs text-muted-foreground">Información del acudiente o tutor legal responsable y de los padres.</p>
                                    </div>

                                    {/* Acudiente / Tutor Legal */}
                                    <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 font-semibold text-foreground text-xs">
                                                <Shield className="size-3.5 text-primary" />
                                                <span>Acudiente / Tutor Legal Principal</span>
                                            </div>
                                            <Badge variant="outline" className="text-[10px] bg-card">Oficial</Badge>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2.5">
                                            <div className="col-span-2 space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Nombre Completo *</Label>
                                                <Input
                                                    value={guardianName}
                                                    onChange={(e) => setGuardianName(e.target.value)}
                                                    placeholder="Ej: Martha Patricia Pérez"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Parentesco</Label>
                                                <Select value={guardianRelationship} onValueChange={setGuardianRelationship}>
                                                    <SelectTrigger className="">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {["Madre", "Padre", "Abuela", "Abuelo", "Tía", "Tío", "Hermano/a", "Tutor Legal", "Otro"].map((r) => (
                                                            <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-4 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Tipo Documento</Label>
                                                <Select value={guardianDocType} onValueChange={(v: StudentDocumentType) => setGuardianDocType(v)}>
                                                    <SelectTrigger className="">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {DOCUMENT_TYPES.map((d) => (
                                                            <SelectItem key={d.value} value={d.value} className="text-xs">{d.label}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Número Documento</Label>
                                                <Input
                                                    value={guardianDocNumber}
                                                    onChange={(e) => setGuardianDocNumber(e.target.value)}
                                                    placeholder="52.345.678"
                                                    className="font-mono"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Teléfono Celular *</Label>
                                                <Input
                                                    value={guardianPhone}
                                                    onChange={(e) => setGuardianPhone(e.target.value)}
                                                    placeholder="310 123 4567"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Correo Electrónico</Label>
                                                <Input
                                                    type="email"
                                                    value={guardianEmail}
                                                    onChange={(e) => setGuardianEmail(e.target.value)}
                                                    placeholder="acudiente@gmail.com"
                                                    className=""
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Dirección del Acudiente</Label>
                                                <Input
                                                    value={guardianAddress}
                                                    onChange={(e) => setGuardianAddress(e.target.value)}
                                                    placeholder="Calle 45 # 12-34"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Ocupación / Profesión</Label>
                                                <Input
                                                    value={guardianOccupation}
                                                    onChange={(e) => setGuardianOccupation(e.target.value)}
                                                    placeholder="Ej: Contadora, Docente, Independiente"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Datos del Padre */}
                                    <div className="p-3 rounded-lg border border-border bg-card space-y-2.5">
                                        <div className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                                            <User className="size-3.5 text-muted-foreground" />
                                            <span>Información del Padre</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Nombre Completo</Label>
                                                <Input
                                                    value={fatherName}
                                                    onChange={(e) => setFatherName(e.target.value)}
                                                    placeholder="Nombres y Apellidos"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Número de Documento</Label>
                                                <Input
                                                    value={fatherDocNumber}
                                                    onChange={(e) => setFatherDocNumber(e.target.value)}
                                                    placeholder="C.C. 19.876.543"
                                                    className="font-mono"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Teléfono</Label>
                                                <Input
                                                    value={fatherPhone}
                                                    onChange={(e) => setFatherPhone(e.target.value)}
                                                    placeholder="300 000 0000"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Correo Electrónico</Label>
                                                <Input
                                                    type="email"
                                                    value={fatherEmail}
                                                    onChange={(e) => setFatherEmail(e.target.value)}
                                                    placeholder="padre@gmail.com"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Ocupación</Label>
                                                <Input
                                                    value={fatherOccupation}
                                                    onChange={(e) => setFatherOccupation(e.target.value)}
                                                    placeholder="Ej: Ingeniero, Comerciante"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Datos de la Madre */}
                                    <div className="p-3 rounded-lg border border-border bg-card space-y-2.5">
                                        <div className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                                            <User className="size-3.5 text-muted-foreground" />
                                            <span>Información de la Madre</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Nombre Completo</Label>
                                                <Input
                                                    value={motherName}
                                                    onChange={(e) => setMotherName(e.target.value)}
                                                    placeholder="Nombres y Apellidos"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Número de Documento</Label>
                                                <Input
                                                    value={motherDocNumber}
                                                    onChange={(e) => setMotherDocNumber(e.target.value)}
                                                    placeholder="C.C. 52.123.456"
                                                    className="font-mono"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Teléfono</Label>
                                                <Input
                                                    value={motherPhone}
                                                    onChange={(e) => setMotherPhone(e.target.value)}
                                                    placeholder="315 000 0000"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2.5">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Correo Electrónico</Label>
                                                <Input
                                                    type="email"
                                                    value={motherEmail}
                                                    onChange={(e) => setMotherEmail(e.target.value)}
                                                    placeholder="madre@gmail.com"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Ocupación</Label>
                                                <Input
                                                    value={motherOccupation}
                                                    onChange={(e) => setMotherOccupation(e.target.value)}
                                                    placeholder="Ej: Administradora, Enfermera"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 3: Residencia y Emergencia */}
                            {tab === "location" && (
                                <div className="space-y-4 text-xs">
                                    <div className="space-y-0.5 pb-2 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">Residencia y Contactos de Emergencia</h3>
                                        <p className="text-xs text-muted-foreground">Lugar de domicilio y números telefónicos prioritarios para emergencias.</p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="col-span-2 space-y-1.5">
                                            <Label className="text-xs font-medium">Dirección de Residencia</Label>
                                            <Input
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="Carrera 15 # 45-20 Apto 301"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Ciudad / Municipio</Label>
                                            <Input
                                                value={city}
                                                onChange={(e) => setCity(e.target.value)}
                                                placeholder="Ej: Bogotá"
                                                className=""
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Barrio</Label>
                                            <Input
                                                value={neighborhood}
                                                onChange={(e) => setNeighborhood(e.target.value)}
                                                placeholder="Ej: Chapinero Central"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Estrato Socioeconómico</Label>
                                            <Select value={stratum} onValueChange={setStratum}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {[1, 2, 3, 4, 5, 6].map((est) => (
                                                        <SelectItem key={est} value={String(est)} className="text-xs">
                                                            Estrato {est}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Zona de Residencia</Label>
                                            <Select value={residenceZone} onValueChange={setResidenceZone}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Urbana" className="text-xs">Urbana</SelectItem>
                                                    <SelectItem value="Rural" className="text-xs">Rural</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Contactos de Emergencia (Doble) */}
                                    <div className="pt-2 border-t border-border space-y-3">
                                        <div className="font-semibold text-foreground text-xs flex items-center gap-1.5">
                                            <HeartPulse className="size-3.5 text-primary" />
                                            <span>Contactos de Emergencia Inmediata</span>
                                        </div>

                                        {/* Contacto 1 */}
                                        <div className="grid grid-cols-3 gap-2.5 p-2.5 rounded-lg border border-border bg-muted/20">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Contacto Principal</Label>
                                                <Input
                                                    value={emergencyContactName}
                                                    onChange={(e) => setEmergencyContactName(e.target.value)}
                                                    placeholder="Nombre completo"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Teléfono Principal</Label>
                                                <Input
                                                    value={emergencyContactPhone}
                                                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                                                    placeholder="312 000 0000"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Parentesco</Label>
                                                <Input
                                                    value={emergencyContactRelationship}
                                                    onChange={(e) => setEmergencyContactRelationship(e.target.value)}
                                                    placeholder="Ej: Madre, Tía"
                                                    className=""
                                                />
                                            </div>
                                        </div>

                                        {/* Contacto 2 */}
                                        <div className="grid grid-cols-3 gap-2.5 p-2.5 rounded-lg border border-border bg-muted/20">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Contacto Secundario</Label>
                                                <Input
                                                    value={secondaryEmergencyContactName}
                                                    onChange={(e) => setSecondaryEmergencyContactName(e.target.value)}
                                                    placeholder="Nombre alternativo"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Teléfono Secundario</Label>
                                                <Input
                                                    value={secondaryEmergencyContactPhone}
                                                    onChange={(e) => setSecondaryEmergencyContactPhone(e.target.value)}
                                                    placeholder="318 000 0000"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] text-muted-foreground">Parentesco</Label>
                                                <Input
                                                    value={secondaryEmergencyContactRelationship}
                                                    onChange={(e) => setSecondaryEmergencyContactRelationship(e.target.value)}
                                                    placeholder="Ej: Padre, Vecina"
                                                    className=""
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 4: Salud, Inclusión (PIAR) y SIMAT */}
                            {tab === "health" && (
                                <div className="space-y-4 text-xs">
                                    <div className="space-y-0.5 pb-2 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">Salud, Inclusión (PIAR) y SIMAT</h3>
                                        <p className="text-xs text-muted-foreground">Entidad de salud (EPS), adecuaciones de inclusión educativa y código SIMAT.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Entidad Promotora de Salud (EPS)</Label>
                                            <Input
                                                value={healthProvider}
                                                onChange={(e) => setHealthProvider(e.target.value)}
                                                placeholder="Ej: Sura, Sanitas, Compensar, Nueva EPS"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Régimen de Afiliación</Label>
                                            <Select value={healthAffiliationRegime} onValueChange={setHealthAffiliationRegime}>
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Contributivo" className="text-xs">Contributivo</SelectItem>
                                                    <SelectItem value="Subsidiado" className="text-xs">Subsidiado</SelectItem>
                                                    <SelectItem value="Especial" className="text-xs">Especial / Fuerzas Militares</SelectItem>
                                                    <SelectItem value="Particular" className="text-xs">Particular / Sin EPS</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Tipo de Discapacidad / Condición</Label>
                                            <Input
                                                value={disabilityType}
                                                onChange={(e) => setDisabilityType(e.target.value)}
                                                placeholder="Ej: Auditiva, Visual, Cognitiva, Ninguna"
                                                className=""
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium">Código SIMAT Oficial</Label>
                                            <Input
                                                value={simatCode}
                                                onChange={(e) => setSimatCode(e.target.value)}
                                                placeholder="Ej: SIMAT-2026-98124"
                                                className="font-mono"
                                            />
                                        </div>
                                    </div>

                                    {/* Switch PIAR */}
                                    <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20">
                                        <div className="space-y-0.5 pr-3">
                                            <div className="flex items-center gap-1.5">
                                                <Label className="text-xs font-medium cursor-pointer">
                                                    Plan Individual de Ajustes Razonables (PIAR)
                                                </Label>
                                                {hasPiar && (
                                                    <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary">
                                                        Activo
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-muted-foreground">
                                                Activa esta opción si el estudiante cuenta con adecuaciones curriculares o proceso formal de inclusión educativa.
                                            </p>
                                        </div>
                                        <Switch checked={hasPiar} onCheckedChange={setHasPiar} />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-medium">Condición Médica, Alergias y Medicamentos</Label>
                                        <Textarea
                                            value={medicalNotes}
                                            onChange={(e) => setMedicalNotes(e.target.value)}
                                            placeholder="Describe alergias severas (penicilina, maní, polen), asma, uso de inhalador o recomendaciones de actividad física..."
                                            className="text-xs min-h-[60px] resize-none"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-medium">Observaciones Generales de Matrícula</Label>
                                        <Input
                                            value={generalObservations}
                                            onChange={(e) => setGeneralObservations(e.target.value)}
                                            placeholder="Anotaciones administrativas o antecedentes del colegio anterior..."
                                            className=""
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Pestaña 5: Matrícula Directa en Grupo */}
                            {tab === "enrollment" && (
                                <div className="space-y-4 text-xs">
                                    <div className="space-y-0.5 pb-2 border-b border-border">
                                        <h3 className="text-sm font-semibold text-foreground">Matrícula y Asignación de Curso</h3>
                                        <p className="text-xs text-muted-foreground">
                                            {academicYear
                                                ? `Asignación inmediata de curso escolar y folio de matrícula para el año ${yearLabel}.`
                                                : "Asignación de curso escolar y folio de matrícula institucional."}
                                        </p>
                                    </div>

                                    {!academicYear ? (
                                        <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/10 space-y-1.5">
                                            <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400 text-xs">
                                                <School className="size-3.5" />
                                                <span>No hay periodos vigentes</span>
                                            </div>
                                            <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                                                No hay un año lectivo activo seleccionado en la institución. El estudiante se registrará en el directorio general, pero la asignación de curso quedará pendiente hasta que exista un año lectivo configurado.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5">
                                            <div className="flex items-center gap-1.5 font-semibold text-foreground text-xs">
                                                <School className="size-3.5 text-primary" />
                                                <span>Asignación Inmediata de Curso (Año Lectivo {yearLabel})</span>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground">
                                                Opcional. Puedes ubicar al estudiante en un curso escolar de inmediato o dejarlo sin curso para asignarlo posteriormente desde la tabla.
                                            </p>
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-medium">Curso de Destino</Label>
                                        <Select
                                            value={targetCourseId || "none"}
                                            onValueChange={(val) => setTargetCourseId(val === "none" ? "" : val)}
                                            disabled={!academicYear || courseGroups.length === 0}
                                        >
                                            <SelectTrigger className="">
                                                <SelectValue placeholder={!academicYear ? "Sin año lectivo activo" : "Seleccionar curso escolar (Opcional)..."} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none" className="text-xs">
                                                    Sin asignar por ahora (Pendiente)
                                                </SelectItem>
                                                {courseGroups.map((cg) => (
                                                    <SelectItem key={cg.id} value={cg.publicId || cg.id} className="text-xs">
                                                        {cg.name} {cg.academicGradeName ? `(${cg.academicGradeName})` : ""}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {targetCourseId && (
                                        <div className="grid grid-cols-2 gap-3 pt-1">
                                            <div className="space-y-1.5">
                                                <Label className="text-xs font-medium">Fecha Oficial de Matrícula</Label>
                                                <Input
                                                    type="date"
                                                    value={enrollmentDate}
                                                    onChange={(e) => setEnrollmentDate(e.target.value)}
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-xs font-medium">Folio / Número de Matrícula</Label>
                                                <Input
                                                    value={enrollmentNumber}
                                                    onChange={(e) => setEnrollmentNumber(e.target.value)}
                                                    placeholder={academicYear ? `Ej: MAT-${academicYear}-001` : "Ej: MAT-001"}
                                                    className="font-mono"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </main>
                    </div>

                    <DialogFooter className="px-6 py-3 border-t border-border shrink-0 flex items-center justify-between gap-2 bg-card">
                        <div className="text-[11px] text-muted-foreground">
                            Año Institucional: <strong className="font-semibold text-foreground">{yearLabel}</strong>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                className="text-xs"
                            >
                                Cancelar
                            </Button>

                            {currentStepIndex > 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const prev = stepIds[currentStepIndex - 1]
                                        if (prev) setTab(prev)
                                    }}
                                    className="text-xs gap-1"
                                >
                                    <ChevronLeft className="size-3.5" />
                                    <span>Anterior</span>
                                </Button>
                            )}

                            {currentStepIndex < stepIds.length - 1 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const next = stepIds[currentStepIndex + 1]
                                        if (next) setTab(next)
                                    }}
                                    className="text-xs gap-1"
                                >
                                    <span>Siguiente</span>
                                    <ChevronRight className="size-3.5" />
                                </Button>
                            )}

                            <Button
                                type="submit"
                                size="sm"
                                disabled={registerStudentMutation.isPending || !firstName.trim() || !lastName.trim()}
                                className="text-xs gap-1.5"
                            >
                                {registerStudentMutation.isPending && (
                                    <Loader2 className="size-3.5 animate-spin" />
                                )}
                                <span>Crear Estudiante</span>
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
