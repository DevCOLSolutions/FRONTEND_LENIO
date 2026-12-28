"use client"

import React, { useState, useEffect, useRef } from "react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
    SheetClose,
} from "@workspace/ui/components/sheet"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Switch } from "@workspace/ui/components/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import {
    Phone,
    HeartPulse,
    School,
    Check,
    Copy,
    Users,
    Camera,
    Pencil,
    Save,
    Loader2,
    MapPin,
    FileText,
    Wand2,
    UserMinus,
    AlertCircle,
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { StudentDirectoryItem } from "@/types/academic-hierarchy"
import { UpdateStudentPayload } from "@/types/student"
import { useUpdateStudent } from "@/hooks/students/use-update-student"
import { useCourseGroups, useEnrollStudentInAcademicYear } from "@/hooks/academic/use-academic-hierarchy"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { StudentDeleteDialog } from "./student-delete-dialog"
import { StudentWithdrawDialog } from "./student-withdraw-dialog"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { getNextStudentCode } from "@/hooks/students/use-next-student-code"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

export const DOCUMENT_TYPES = [
    { value: 0, code: "None", label: "Sin documento oficial" },
    { value: 1, code: "RegistroCivil", label: "R.C. - Registro Civil" },
    { value: 2, code: "TarjetaIdentidad", label: "T.I. - Tarjeta de Identidad" },
    { value: 3, code: "CedulaCiudadania", label: "C.C. - Cédula de Ciudadanía" },
    { value: 4, code: "CedulaExtranjeria", label: "C.E. - Cédula de Extranjería" },
    { value: 5, code: "Pasaporte", label: "PAS - Pasaporte" },
    { value: 6, code: "PEP", label: "PEP - Permiso Especial de Permanencia" },
    { value: 7, code: "Other", label: "Otro documento" },
]

export const BLOOD_TYPES = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
export const GENDER_OPTIONS = ["Femenino", "Masculino", "Otro", "No especificado"]
export const REGIMEN_OPTIONS = ["Contributivo", "Subsidiado", "Especial", "Ninguno"]
export const ZONE_OPTIONS = ["Urbana", "Rural"]
export const STRATUM_OPTIONS = [1, 2, 3, 4, 5, 6]

const DOC_TYPE_LOOKUP: Record<string, number> = {
    None: 0,
    RegistroCivil: 1,
    RC: 1,
    TarjetaIdentidad: 2,
    TI: 2,
    CedulaCiudadania: 3,
    CC: 3,
    CedulaExtranjeria: 4,
    CE: 4,
    Pasaporte: 5,
    PAS: 5,
    Passport: 5,
    PEP: 6,
    Other: 7,
    Otro: 7,
}

function parseDocumentTypeNumber(docType?: string | number | null): number {
    if (docType === null || docType === undefined) return 0
    if (typeof docType === "number") return docType
    const str = String(docType).trim()
    const num = parseInt(str, 10)
    if (!isNaN(num) && num >= 0 && num <= 7) return num
    return DOC_TYPE_LOOKUP[str] ?? 0
}

function formatDocumentTypeLabel(docType?: string | number | null): string {
    const num = parseDocumentTypeNumber(docType)
    const found = DOCUMENT_TYPES.find((d) => d.value === num)
    return found ? found.label : "Sin documento oficial"
}

interface StudentDetailDrawerProps {
    student: StudentDirectoryItem | null
    open: boolean
    onOpenChange: (open: boolean) => void
    academicYear?: number
    initialIsEditing?: boolean
    onEnrollStudent?: (studentId: string) => void
    onStudentUpdated?: (student: StudentDirectoryItem) => void
}

export function StudentDetailDrawer({
    student,
    open,
    onOpenChange,
    academicYear: propYear,
    initialIsEditing = false,
    onStudentUpdated,
}: StudentDetailDrawerProps) {
    const { selectedYearNumber } = useActiveAcademicYear()
    const academicYear = propYear ?? selectedYearNumber ?? new Date().getFullYear()
    const { id: academicYearId, label: yearLabel } = useSchoolYear()

    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = routeParams?.nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || activeWorkspace?.id || ""

    const updateStudentMutation = useUpdateStudent()
    const enrollStudentMutation = useEnrollStudentInAcademicYear()
    const { data: courseGroups = [] } = useCourseGroups(academicYear, academicYearId)

    // Local assignment state for immediate feedback
    const [assignedCourseId, setAssignedCourseId] = useState<string | undefined>(student?.currentCourseId)
    const [assignedCourseName, setAssignedCourseName] = useState<string | undefined>(student?.currentCourseName)
    const [assignedGradeName, setAssignedGradeName] = useState<string | undefined>(student?.currentGradeName || student?.academicGradeName)

    // Assignment modal state
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
    const [selectedCourseGroupPublicId, setSelectedCourseGroupPublicId] = useState("")
    const [enrollmentDate, setEnrollmentDate] = useState(() => new Date().toISOString().split("T")[0])
    const [enrollmentNumber, setEnrollmentNumber] = useState("")
    const [enrollmentObservations, setEnrollmentObservations] = useState("")

    // Sub-dialogs state
    const [isEditing, setIsEditing] = useState(initialIsEditing)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false)
    const [activeTab, setActiveTab] = useState("identity")

    const [copiedKey, setCopiedKey] = useState<string | null>(null)
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null)
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
    const [isFetchingNextCode, setIsFetchingNextCode] = useState(false)
    const [conflictError, setConflictError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    // Form fields state
    const [formData, setFormData] = useState({
        // Identidad
        firstName: "",
        middleName: "",
        lastName: "",
        secondSurname: "",
        studentCode: "",
        email: "",
        documentType: 0,
        documentNumber: "",
        documentIssueLocation: "",
        documentIssueDate: "",
        birthDate: "",
        birthLocation: "",
        nationality: "Colombiana",
        gender: "",
        bloodType: "",
        rhFactor: "",

        // Ubicación y Residencia
        address: "",
        neighborhood: "",
        city: "",
        stratum: 1,
        zone: "Urbana",

        // Núcleo Familiar - Acudiente
        guardianName: "",
        guardianRelationship: "Madre",
        guardianDocumentType: 3,
        guardianDocumentNumber: "",
        guardianPhone: "",
        guardianEmail: "",
        guardianAddress: "",
        guardianOccupation: "",

        // Núcleo Familiar - Padre
        fatherName: "",
        fatherDocumentType: 3,
        fatherDocumentNumber: "",
        fatherPhone: "",
        fatherEmail: "",
        fatherAddress: "",
        fatherOccupation: "",

        // Núcleo Familiar - Madre
        motherName: "",
        motherDocumentType: 3,
        motherDocumentNumber: "",
        motherPhone: "",
        motherEmail: "",
        motherAddress: "",
        motherOccupation: "",

        // Emergencias
        emergencyContactName: "",
        emergencyContactPhone: "",
        emergencyContactRelationship: "",
        secondaryEmergencyContactName: "",
        secondaryEmergencyContactPhone: "",
        secondaryEmergencyContactRelationship: "",

        // Salud e Inclusión
        eps: "",
        affiliationRegime: "Contributivo",
        disabilityType: "",
        hasPiar: false,
        medicalNotes: "",

        // Matrícula y Sistema
        simatCode: "",
        generalObservations: "",
        isActive: true,
    })

    const resetFormFromStudent = (s: StudentDirectoryItem) => {
        setFormData({
            firstName: s.firstName || "",
            middleName: s.middleName || "",
            lastName: s.lastName || "",
            secondSurname: s.secondSurname || "",
            studentCode: s.studentCode || "",
            email: s.email || "",
            documentType: parseDocumentTypeNumber(s.documentType),
            documentNumber: s.documentNumber || "",
            documentIssueLocation: s.documentIssueLocation || "",
            documentIssueDate: s.documentIssueDate ? (s.documentIssueDate.split("T")[0] ?? "") : "",
            birthDate: s.birthDate ? (s.birthDate.split("T")[0] ?? "") : "",
            birthLocation: s.birthLocation || "",
            nationality: s.nationality || "Colombiana",
            gender: s.gender || "",
            bloodType: s.bloodType || "",
            rhFactor: s.rhFactor || "",

            address: s.address || "",
            neighborhood: s.neighborhood || "",
            city: s.city || "",
            stratum: typeof s.stratum === "number" ? s.stratum : 1,
            zone: s.zone || "Urbana",

            guardianName: s.guardianName || "",
            guardianRelationship: s.guardianRelationship || "Madre",
            guardianDocumentType: parseDocumentTypeNumber(s.guardianDocumentType ?? 3),
            guardianDocumentNumber: s.guardianDocumentNumber || "",
            guardianPhone: s.guardianPhone || "",
            guardianEmail: s.guardianEmail || "",
            guardianAddress: s.guardianAddress || "",
            guardianOccupation: s.guardianOccupation || "",

            fatherName: s.fatherName || "",
            fatherDocumentType: parseDocumentTypeNumber(s.fatherDocumentType ?? 3),
            fatherDocumentNumber: s.fatherDocumentNumber || "",
            fatherPhone: s.fatherPhone || "",
            fatherEmail: s.fatherEmail || "",
            fatherAddress: s.fatherAddress || "",
            fatherOccupation: s.fatherOccupation || "",

            motherName: s.motherName || "",
            motherDocumentType: parseDocumentTypeNumber(s.motherDocumentType ?? 3),
            motherDocumentNumber: s.motherDocumentNumber || "",
            motherPhone: s.motherPhone || "",
            motherEmail: s.motherEmail || "",
            motherAddress: s.motherAddress || "",
            motherOccupation: s.motherOccupation || "",

            emergencyContactName: s.emergencyContactName || "",
            emergencyContactPhone: s.emergencyContactPhone || "",
            emergencyContactRelationship: s.emergencyContactRelationship || "",
            secondaryEmergencyContactName: s.secondaryEmergencyContactName || "",
            secondaryEmergencyContactPhone: s.secondaryEmergencyContactPhone || "",
            secondaryEmergencyContactRelationship: s.secondaryEmergencyContactRelationship || "",

            eps: s.eps || "",
            affiliationRegime: s.affiliationRegime || "Contributivo",
            disabilityType: s.disabilityType || "",
            hasPiar: s.hasPiar ?? false,
            medicalNotes: s.medicalNotes || "",

            simatCode: s.simatCode || "",
            generalObservations: s.generalObservations || "",
            isActive: s.isActive ?? true,
        })
    }

    // Sync form data whenever student changes
    useEffect(() => {
        if (!student) return
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincronizar el formulario editable cuando cambia el estudiante seleccionado
        resetFormFromStudent(student)
        setPhotoPreviewUrl(student.profilePictureUrl || null)
        setIsEditing(initialIsEditing)
        setConflictError(null)
        setAssignedCourseId(student.currentCourseId)
        setAssignedCourseName(student.currentCourseName)
        setAssignedGradeName(student.currentGradeName || student.academicGradeName)
    }, [student, open, initialIsEditing])

    if (!student) return null

    const computedFullName = [formData.firstName, formData.middleName, formData.lastName, formData.secondSurname]
        .filter(Boolean)
        .join(" ")
        .trim() || student.fullName || "Estudiante"

    const initials =
        computedFullName
            .split(" ")
            .map((p) => p[0])
            .filter(Boolean)
            .slice(0, 2)
            .join("")
            .toUpperCase() || "E"

    const handleAssignCourseSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!student || !selectedCourseGroupPublicId) {
            sileo.error({
                title: "Selección requerida",
                description: "Debes seleccionar un curso o salón escolar de destino.",
            })
            return
        }

        try {
            const placement = await enrollStudentMutation.mutateAsync({
                studentId: student.id,
                payload: {
                    courseGroupPublicId: selectedCourseGroupPublicId,
                    enrollmentDate: enrollmentDate || new Date().toISOString().split("T")[0],
                    enrollmentNumber: enrollmentNumber.trim() || undefined,
                    observations: enrollmentObservations.trim() || undefined,
                },
            })

            const selectedGroup = courseGroups.find(
                (cg) => cg.id === selectedCourseGroupPublicId || cg.publicId === selectedCourseGroupPublicId
            )
            const newCourseName = placement?.courseGroupName || selectedGroup?.name || "Curso Asignado"
            const newGradeName = placement?.academicGradeName || selectedGroup?.academicGradeName

            setAssignedCourseId(selectedCourseGroupPublicId)
            setAssignedCourseName(newCourseName)
            setAssignedGradeName(newGradeName)

            if (onStudentUpdated) {
                onStudentUpdated({
                    ...student,
                    currentCourseId: selectedCourseGroupPublicId,
                    currentCourseName: newCourseName,
                    currentGradeName: newGradeName,
                    academicGradeName: newGradeName,
                })
            }

            setIsAssignModalOpen(false)
        } catch {
            // El hook notifica automáticamente
        }
    }

    const handleCopy = (text: string, key: string) => {
        if (!text) return
        navigator.clipboard.writeText(text)
        setCopiedKey(key)
        setTimeout(() => setCopiedKey(null), 2000)
    }

    const handleChange = (field: string, value: unknown) => {
        setFormData((prev) => ({ ...prev, [field]: value } as typeof prev))
        if (field === "studentCode" && conflictError) setConflictError(null)
    }

    const handleAssignNextCode = async () => {
        try {
            setIsFetchingNextCode(true)
            const data = await getNextStudentCode(wsId)
            if (data?.nextStudentCode) {
                handleChange("studentCode", data.nextStudentCode)
                setConflictError(null)
                sileo.info({
                    title: "Código asignado",
                    description: `Se asignó el correlativo ${data.nextStudentCode}.`,
                })
            }
        } catch {
            sileo.error({
                title: "Error",
                description: "No se pudo consultar el siguiente código disponible.",
            })
        } finally {
            setIsFetchingNextCode(false)
        }
    }

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !student) return

        if (file.size > 5 * 1024 * 1024) {
            sileo.error({
                title: "Archivo muy pesado",
                description: "La imagen no debe superar los 5MB.",
            })
            return
        }

        const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
        if (!validTypes.includes(file.type)) {
            sileo.error({
                title: "Formato no compatible",
                description: "Seleccione una imagen en formato JPG, PNG o WebP.",
            })
            return
        }

        const previewUrl = URL.createObjectURL(file)
        setPhotoPreviewUrl(previewUrl)
        setIsUploadingPhoto(true)

        try {
            const uploadData = new FormData()
            uploadData.append("photo", file)

            const uploadEndpoint = student.currentCourseId
                ? ENDPOINTS.classes.studentPhoto(student.currentCourseId, student.id)
                : `/students/${student.id}/photo`

            await apiClient.upload(uploadEndpoint, uploadData, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId,
                },
            })

            sileo.success({
                title: "Foto actualizada",
                description: "La foto de perfil del estudiante se ha subido exitosamente.",
            })
        } catch {
            // Mantenemos la previsualización local
        } finally {
            setIsUploadingPhoto(false)
            if (fileInputRef.current) fileInputRef.current.value = ""
        }
    }

    const handleCancelEdit = () => {
        if (!student) return
        resetFormFromStudent(student)
        setIsEditing(false)
        setConflictError(null)
    }

    const handleSave = async () => {
        if (!student || !student.id) return

        if (!formData.firstName.trim() || !formData.lastName.trim()) {
            sileo.error({
                title: "Campos obligatorios",
                description: "El primer nombre y el primer apellido son obligatorios.",
            })
            return
        }

        if (!formData.studentCode.trim()) {
            sileo.error({
                title: "Código obligatorio",
                description: "El estudiante debe tener un código institucional.",
            })
            return
        }

        const payload: UpdateStudentPayload = {
            firstName: formData.firstName.trim().toUpperCase(),
            middleName: formData.middleName.trim().toUpperCase() || null,
            lastName: formData.lastName.trim().toUpperCase(),
            secondSurname: formData.secondSurname.trim().toUpperCase() || null,
            studentCode: formData.studentCode.trim().toUpperCase(),
            email: formData.email.trim().toLowerCase() || null,
            documentType: Number(formData.documentType) || 0,
            documentNumber: formData.documentNumber.trim() || null,
            documentIssueLocation: formData.documentIssueLocation.trim() || null,
            documentIssueDate: formData.documentIssueDate || null,
            birthDate: formData.birthDate || null,
            birthLocation: formData.birthLocation.trim() || null,
            nationality: formData.nationality.trim() || null,
            gender: formData.gender.trim() || null,
            bloodType: formData.bloodType.trim() || null,
            rhFactor: formData.rhFactor.trim() || null,

            address: formData.address.trim() || null,
            neighborhood: formData.neighborhood.trim() || null,
            city: formData.city.trim() || null,
            stratum: Number(formData.stratum) || null,
            zone: formData.zone || null,

            guardianName: formData.guardianName.trim() || null,
            guardianRelationship: formData.guardianRelationship.trim() || null,
            guardianDocumentType: Number(formData.guardianDocumentType) || null,
            guardianDocumentNumber: formData.guardianDocumentNumber.trim() || null,
            guardianPhone: formData.guardianPhone.trim() || null,
            guardianEmail: formData.guardianEmail.trim().toLowerCase() || null,
            guardianAddress: formData.guardianAddress.trim() || null,
            guardianOccupation: formData.guardianOccupation.trim() || null,

            fatherName: formData.fatherName.trim() || null,
            fatherDocumentType: Number(formData.fatherDocumentType) || null,
            fatherDocumentNumber: formData.fatherDocumentNumber.trim() || null,
            fatherPhone: formData.fatherPhone.trim() || null,
            fatherEmail: formData.fatherEmail.trim().toLowerCase() || null,
            fatherAddress: formData.fatherAddress.trim() || null,
            fatherOccupation: formData.fatherOccupation.trim() || null,

            motherName: formData.motherName.trim() || null,
            motherDocumentType: Number(formData.motherDocumentType) || null,
            motherDocumentNumber: formData.motherDocumentNumber.trim() || null,
            motherPhone: formData.motherPhone.trim() || null,
            motherEmail: formData.motherEmail.trim().toLowerCase() || null,
            motherAddress: formData.motherAddress.trim() || null,
            motherOccupation: formData.motherOccupation.trim() || null,

            emergencyContactName: formData.emergencyContactName.trim() || null,
            emergencyContactPhone: formData.emergencyContactPhone.trim() || null,
            emergencyContactRelationship: formData.emergencyContactRelationship.trim() || null,
            secondaryEmergencyContactName: formData.secondaryEmergencyContactName.trim() || null,
            secondaryEmergencyContactPhone: formData.secondaryEmergencyContactPhone.trim() || null,
            secondaryEmergencyContactRelationship: formData.secondaryEmergencyContactRelationship.trim() || null,

            eps: formData.eps.trim() || null,
            affiliationRegime: formData.affiliationRegime || null,
            disabilityType: formData.disabilityType.trim() || null,
            hasPiar: formData.hasPiar,
            medicalNotes: formData.medicalNotes.trim() || null,

            simatCode: formData.simatCode.trim() || null,
            generalObservations: formData.generalObservations.trim() || null,
            isActive: formData.isActive,
        }

        try {
            await updateStudentMutation.mutateAsync({
                studentId: student.id,
                payload,
                claseId: student.currentCourseId || null,
                workspaceId: wsId || null,
            })

            const updatedStudentItem: StudentDirectoryItem = {
                ...student,
                ...(payload as unknown as StudentDirectoryItem),
                studentCode: payload.studentCode || undefined,
                email: payload.email || undefined,
                fullName: computedFullName,
                id: student.id,
            }

            if (onStudentUpdated) {
                onStudentUpdated(updatedStudentItem)
            }

            setIsEditing(false)
            setConflictError(null)
            sileo.success({
                title: "Expediente actualizado",
                description: `Los datos de ${computedFullName} se guardaron correctamente.`,
            })
        } catch (err: unknown) {
            if (err instanceof Error && (err.message.toLowerCase().includes("código") || err.message.toLowerCase().includes("code"))) {
                setConflictError("El código ya está en uso por otro estudiante.")
            }
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-2xl w-full p-0 flex flex-col h-full bg-card border-l border-border">
                {/* Header Minimalista y Funcional */}
                <SheetHeader className="p-5 border-b border-border/60 shrink-0 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            {/* Avatar */}
                            <div className="relative group shrink-0 size-13 rounded-full border border-border flex items-center justify-center overflow-hidden bg-muted">
                                {photoPreviewUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- Blob URL local de la foto subida; next/image requiere dominios configurados
                                    <img
                                        src={photoPreviewUrl}
                                        alt={computedFullName}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <span className="font-semibold text-sm text-muted-foreground select-none">
                                        {initials}
                                    </span>
                                )}

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploadingPhoto}
                                    title="Subir o cambiar fotografía"
                                    className="absolute inset-0 bg-black/65 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px]"
                                >
                                    {isUploadingPhoto ? (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                        <>
                                            <Camera className="size-3.5 mb-0.5" />
                                            <span className="text-[9px] font-medium leading-none">Foto</span>
                                        </>
                                    )}
                                </button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    className="hidden"
                                    onChange={handlePhotoChange}
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <SheetTitle className="text-base font-semibold truncate leading-tight">
                                        {computedFullName}
                                    </SheetTitle>
                                    {formData.hasPiar && (
                                        <Badge variant="outline" className="text-[10px] h-4.5 px-1.5 border-border bg-muted font-normal">
                                            PIAR
                                        </Badge>
                                    )}
                                    {formData.isActive ? (
                                        <Badge variant="outline" className="text-[10px] h-4.5 px-1.5 border-border font-normal">
                                            Activo
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="text-[10px] h-4.5 px-1.5 border-destructive text-destructive font-normal">
                                            Inactivo
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground font-mono">
                                    <span>{formData.studentCode ? `Cód: ${formData.studentCode}` : "Sin código"}</span>
                                    {formData.simatCode && (
                                        <>
                                            <span>•</span>
                                            <span>SIMAT: {formData.simatCode}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Resumen de Asignación y Ciclo */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2.5 border-t border-border/40">
                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                            <School className="size-3.5 text-muted-foreground" />
                            <span>{assignedCourseName || "Sin curso asignado"}</span>
                            {assignedGradeName && (
                                <span className="text-[11px] text-muted-foreground font-normal">
                                    • {assignedGradeName}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono">Año {yearLabel}</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedCourseGroupPublicId(assignedCourseId || "")
                                    setIsAssignModalOpen(true)
                                }}
                                className="text-[11px] text-primary hover:underline font-normal cursor-pointer"
                            >
                                {assignedCourseId ? "Cambiar" : "Asignar"}
                            </button>
                        </div>
                    </div>
                </SheetHeader>

                {/* Cuerpo del Expediente con Pestañas */}
                <div className="flex-1 overflow-y-auto p-5">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
                        <TabsList className="grid grid-cols-4 w-full h-8 p-1 bg-muted/60 rounded-lg">
                            <TabsTrigger value="identity" className="text-xs">
                                Identidad
                            </TabsTrigger>
                            <TabsTrigger value="family" className="text-xs">
                                Familia
                            </TabsTrigger>
                            <TabsTrigger value="residence" className="text-xs">
                                Residencia
                            </TabsTrigger>
                            <TabsTrigger value="health" className="text-xs">
                                Salud & SIMAT
                            </TabsTrigger>
                        </TabsList>

                        {/* TAB 1: IDENTIDAD EXPANDIDA */}
                        <TabsContent value="identity" className="space-y-4 m-0 text-xs">
                            {isEditing ? (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Primer Nombre *</Label>
                                        <Input
                                            value={formData.firstName}
                                            onChange={(e) => handleChange("firstName", e.target.value)}
                                            placeholder="Ej: Sofía"
                                            className=""
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Segundo Nombre</Label>
                                        <Input
                                            value={formData.middleName}
                                            onChange={(e) => handleChange("middleName", e.target.value)}
                                            placeholder="Ej: María"
                                            className=""
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Primer Apellido *</Label>
                                        <Input
                                            value={formData.lastName}
                                            onChange={(e) => handleChange("lastName", e.target.value)}
                                            placeholder="Ej: Rodríguez"
                                            className=""
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Segundo Apellido</Label>
                                        <Input
                                            value={formData.secondSurname}
                                            onChange={(e) => handleChange("secondSurname", e.target.value)}
                                            placeholder="Ej: Gómez"
                                            className=""
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs">Código Institucional *</Label>
                                            <button
                                                type="button"
                                                onClick={handleAssignNextCode}
                                                disabled={isFetchingNextCode}
                                                className="text-[10px] text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                            >
                                                {isFetchingNextCode ? (
                                                    <Loader2 className="size-2.5 animate-spin" />
                                                ) : (
                                                    <Wand2 className="size-2.5" />
                                                )}
                                                <span>Consecutivo</span>
                                            </button>
                                        </div>
                                        <Input
                                            value={formData.studentCode}
                                            onChange={(e) => handleChange("studentCode", e.target.value.toUpperCase())}
                                            className="font-mono"
                                        />
                                        {conflictError && (
                                            <p className="text-[10px] text-destructive flex items-center gap-1 mt-1">
                                                <AlertCircle className="size-3 shrink-0" />
                                                <span>{conflictError}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Correo Institucional</Label>
                                        <Input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => handleChange("email", e.target.value)}
                                            placeholder="estudiante@colegio.edu.co"
                                            className=""
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Tipo de Documento</Label>
                                        <Select
                                            value={String(formData.documentType)}
                                            onValueChange={(val) => handleChange("documentType", Number(val))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {DOCUMENT_TYPES.map((d) => (
                                                    <SelectItem key={d.value} value={String(d.value)} className="text-xs">
                                                        {d.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Número de Documento</Label>
                                        <Input
                                            value={formData.documentNumber}
                                            onChange={(e) => handleChange("documentNumber", e.target.value)}
                                            placeholder="Ej: 1025896321"
                                            className="font-mono"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Lugar de Expedición</Label>
                                        <Input
                                            value={formData.documentIssueLocation}
                                            onChange={(e) => handleChange("documentIssueLocation", e.target.value)}
                                            placeholder="Ej: Bogotá D.C."
                                            className=""
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Fecha de Expedición</Label>
                                        <Input
                                            type="date"
                                            value={formData.documentIssueDate}
                                            onChange={(e) => handleChange("documentIssueDate", e.target.value)}
                                            className="font-mono"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Fecha de Nacimiento</Label>
                                        <Input
                                            type="date"
                                            value={formData.birthDate}
                                            onChange={(e) => handleChange("birthDate", e.target.value)}
                                            className="font-mono"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Lugar de Nacimiento</Label>
                                        <Input
                                            value={formData.birthLocation}
                                            onChange={(e) => handleChange("birthLocation", e.target.value)}
                                            placeholder="Ej: Medellín, Antioquia"
                                            className=""
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Nacionalidad</Label>
                                        <Input
                                            value={formData.nationality}
                                            onChange={(e) => handleChange("nationality", e.target.value)}
                                            placeholder="Ej: Colombiana"
                                            className=""
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Género</Label>
                                        <Select
                                            value={formData.gender || "No especificado"}
                                            onValueChange={(val) => handleChange("gender", val)}
                                        >
                                            <SelectTrigger className="">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {GENDER_OPTIONS.map((g) => (
                                                    <SelectItem key={g} value={g} className="text-xs">
                                                        {g}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3 p-3 rounded-lg border border-border bg-card/40">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Nombres</span>
                                            <span className="font-medium text-foreground">
                                                {[formData.firstName, formData.middleName].filter(Boolean).join(" ") || "—"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Apellidos</span>
                                            <span className="font-medium text-foreground">
                                                {[formData.lastName, formData.secondSurname].filter(Boolean).join(" ") || "—"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Tipo de Documento</span>
                                            <span className="text-foreground">{formatDocumentTypeLabel(formData.documentType)}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Número de Documento</span>
                                            <span className="font-mono text-foreground font-medium">
                                                {formData.documentNumber || "—"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Lugar / Fecha Expedición</span>
                                            <span className="text-foreground">
                                                {formData.documentIssueLocation || "—"} {formData.documentIssueDate ? `(${formData.documentIssueDate})` : ""}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Fecha de Nacimiento</span>
                                            <span className="font-mono text-foreground">{formData.birthDate || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Lugar de Nacimiento</span>
                                            <span className="text-foreground">{formData.birthLocation || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Nacionalidad / Género</span>
                                            <span className="text-foreground">
                                                {formData.nationality || "Colombiana"} • {formData.gender || "No especificado"}
                                            </span>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="text-[11px] text-muted-foreground block">Correo Institucional</span>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="font-mono text-foreground">{formData.email || "No registrado"}</span>
                                                {formData.email && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(formData.email, "studentEmail")}
                                                        className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    >
                                                        {copiedKey === "studentEmail" ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </TabsContent>

                        {/* TAB 2: NÚCLEO FAMILIAR */}
                        <TabsContent value="family" className="space-y-4 m-0 text-xs">
                            {/* Acudiente / Tutor Legal */}
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center gap-1.5 font-medium text-foreground pb-1 border-b border-border/40">
                                    <Users className="size-3.5 text-muted-foreground" />
                                    <span>Acudiente / Tutor Legal</span>
                                </div>

                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Nombre Completo</Label>
                                            <Input
                                                value={formData.guardianName}
                                                onChange={(e) => handleChange("guardianName", e.target.value)}
                                                placeholder="Ej: María Rodríguez"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Parentesco</Label>
                                            <Input
                                                value={formData.guardianRelationship}
                                                onChange={(e) => handleChange("guardianRelationship", e.target.value)}
                                                placeholder="Ej: Madre, Padre, Tía"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Teléfono</Label>
                                            <Input
                                                value={formData.guardianPhone}
                                                onChange={(e) => handleChange("guardianPhone", e.target.value)}
                                                placeholder="Ej: 3101234567"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Correo Electrónico</Label>
                                            <Input
                                                type="email"
                                                value={formData.guardianEmail}
                                                onChange={(e) => handleChange("guardianEmail", e.target.value)}
                                                placeholder="acudiente@correo.com"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Documento Acudiente</Label>
                                            <Input
                                                value={formData.guardianDocumentNumber}
                                                onChange={(e) => handleChange("guardianDocumentNumber", e.target.value)}
                                                placeholder="Número de cédula"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Ocupación</Label>
                                            <Input
                                                value={formData.guardianOccupation}
                                                onChange={(e) => handleChange("guardianOccupation", e.target.value)}
                                                placeholder="Ej: Docente, Comerciante"
                                                className=""
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Nombre</span>
                                            <span className="font-medium text-foreground">{formData.guardianName || "Sin acudiente registrado"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Parentesco</span>
                                            <span className="text-foreground">{formData.guardianRelationship || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Teléfono</span>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="font-mono text-foreground">{formData.guardianPhone || "—"}</span>
                                                {formData.guardianPhone && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(formData.guardianPhone, "gPhone")}
                                                        className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    >
                                                        {copiedKey === "gPhone" ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Correo</span>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="font-mono text-foreground truncate">{formData.guardianEmail || "—"}</span>
                                                {formData.guardianEmail && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(formData.guardianEmail, "gEmail")}
                                                        className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    >
                                                        {copiedKey === "gEmail" ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {formData.guardianDocumentNumber && (
                                            <div>
                                                <span className="text-[11px] text-muted-foreground block">Documento</span>
                                                <span className="font-mono text-foreground">{formData.guardianDocumentNumber}</span>
                                            </div>
                                        )}
                                        {formData.guardianOccupation && (
                                            <div>
                                                <span className="text-[11px] text-muted-foreground block">Ocupación</span>
                                                <span className="text-foreground">{formData.guardianOccupation}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Datos del Padre */}
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center justify-between pb-1 border-b border-border/40">
                                    <span className="font-medium text-foreground">Padre</span>
                                </div>

                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Nombre del Padre</Label>
                                            <Input
                                                value={formData.fatherName}
                                                onChange={(e) => handleChange("fatherName", e.target.value)}
                                                placeholder="Nombre completo"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Teléfono</Label>
                                            <Input
                                                value={formData.fatherPhone}
                                                onChange={(e) => handleChange("fatherPhone", e.target.value)}
                                                placeholder="Ej: 3110000000"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Documento</Label>
                                            <Input
                                                value={formData.fatherDocumentNumber}
                                                onChange={(e) => handleChange("fatherDocumentNumber", e.target.value)}
                                                placeholder="Cédula"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Correo</Label>
                                            <Input
                                                type="email"
                                                value={formData.fatherEmail}
                                                onChange={(e) => handleChange("fatherEmail", e.target.value)}
                                                placeholder="padre@correo.com"
                                                className=""
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Nombre</span>
                                            <span className="text-foreground">{formData.fatherName || "No registrado"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Teléfono</span>
                                            <span className="font-mono text-foreground">{formData.fatherPhone || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Documento</span>
                                            <span className="font-mono text-foreground">{formData.fatherDocumentNumber || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Correo</span>
                                            <span className="font-mono text-foreground">{formData.fatherEmail || "—"}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Datos de la Madre */}
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center justify-between pb-1 border-b border-border/40">
                                    <span className="font-medium text-foreground">Madre</span>
                                </div>

                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Nombre de la Madre</Label>
                                            <Input
                                                value={formData.motherName}
                                                onChange={(e) => handleChange("motherName", e.target.value)}
                                                placeholder="Nombre completo"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Teléfono</Label>
                                            <Input
                                                value={formData.motherPhone}
                                                onChange={(e) => handleChange("motherPhone", e.target.value)}
                                                placeholder="Ej: 3120000000"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Documento</Label>
                                            <Input
                                                value={formData.motherDocumentNumber}
                                                onChange={(e) => handleChange("motherDocumentNumber", e.target.value)}
                                                placeholder="Cédula"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Correo</Label>
                                            <Input
                                                type="email"
                                                value={formData.motherEmail}
                                                onChange={(e) => handleChange("motherEmail", e.target.value)}
                                                placeholder="madre@correo.com"
                                                className=""
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Nombre</span>
                                            <span className="text-foreground">{formData.motherName || "No registrada"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Teléfono</span>
                                            <span className="font-mono text-foreground">{formData.motherPhone || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Documento</span>
                                            <span className="font-mono text-foreground">{formData.motherDocumentNumber || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Correo</span>
                                            <span className="font-mono text-foreground">{formData.motherEmail || "—"}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        {/* TAB 3: RESIDENCIA Y EMERGENCIAS */}
                        <TabsContent value="residence" className="space-y-4 m-0 text-xs">
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center gap-1.5 font-medium text-foreground pb-1 border-b border-border/40">
                                    <MapPin className="size-3.5 text-muted-foreground" />
                                    <span>Residencia y Ubicación Socioeconómica</span>
                                </div>

                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="col-span-2 space-y-1">
                                            <Label className="text-xs">Dirección de Domicilio</Label>
                                            <Input
                                                value={formData.address}
                                                onChange={(e) => handleChange("address", e.target.value)}
                                                placeholder="Ej: Calle 45 # 12-34 Apto 302"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Barrio</Label>
                                            <Input
                                                value={formData.neighborhood}
                                                onChange={(e) => handleChange("neighborhood", e.target.value)}
                                                placeholder="Ej: Teusaquillo"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Ciudad / Municipio</Label>
                                            <Input
                                                value={formData.city}
                                                onChange={(e) => handleChange("city", e.target.value)}
                                                placeholder="Ej: Bogotá"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Estrato</Label>
                                            <Select
                                                value={String(formData.stratum)}
                                                onValueChange={(val) => handleChange("stratum", Number(val))}
                                            >
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {STRATUM_OPTIONS.map((s) => (
                                                        <SelectItem key={s} value={String(s)} className="text-xs">
                                                            Estrato {s}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Zona</Label>
                                            <Select
                                                value={formData.zone}
                                                onValueChange={(val) => handleChange("zone", val)}
                                            >
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {ZONE_OPTIONS.map((z) => (
                                                        <SelectItem key={z} value={z} className="text-xs">
                                                            {z}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="col-span-2">
                                            <span className="text-[11px] text-muted-foreground block">Dirección</span>
                                            <span className="text-foreground">{formData.address || "No registrada"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Barrio / Ciudad</span>
                                            <span className="text-foreground">
                                                {formData.neighborhood || "—"} {formData.city ? `(${formData.city})` : ""}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Estrato y Zona</span>
                                            <span className="text-foreground">
                                                Estrato {formData.stratum} • Zona {formData.zone}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Contactos de Emergencia */}
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center gap-1.5 font-medium text-foreground pb-1 border-b border-border/40">
                                    <Phone className="size-3.5 text-muted-foreground" />
                                    <span>Contactos de Emergencia</span>
                                </div>

                                {isEditing ? (
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-3 gap-2">
                                            <div className="space-y-1 col-span-2">
                                                <Label className="text-xs">Contacto Principal</Label>
                                                <Input
                                                    value={formData.emergencyContactName}
                                                    onChange={(e) => handleChange("emergencyContactName", e.target.value)}
                                                    placeholder="Nombre completo"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Parentesco</Label>
                                                <Input
                                                    value={formData.emergencyContactRelationship}
                                                    onChange={(e) => handleChange("emergencyContactRelationship", e.target.value)}
                                                    placeholder="Ej: Tío"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1 col-span-3">
                                                <Label className="text-xs">Teléfono Principal</Label>
                                                <Input
                                                    value={formData.emergencyContactPhone}
                                                    onChange={(e) => handleChange("emergencyContactPhone", e.target.value)}
                                                    placeholder="Ej: 3109876543"
                                                    className="font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/30">
                                            <div className="space-y-1 col-span-2">
                                                <Label className="text-xs">Contacto Secundario</Label>
                                                <Input
                                                    value={formData.secondaryEmergencyContactName}
                                                    onChange={(e) => handleChange("secondaryEmergencyContactName", e.target.value)}
                                                    placeholder="Nombre alternativo"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Parentesco</Label>
                                                <Input
                                                    value={formData.secondaryEmergencyContactRelationship}
                                                    onChange={(e) => handleChange("secondaryEmergencyContactRelationship", e.target.value)}
                                                    placeholder="Ej: Abuela"
                                                    className=""
                                                />
                                            </div>
                                            <div className="space-y-1 col-span-3">
                                                <Label className="text-xs">Teléfono Secundario</Label>
                                                <Input
                                                    value={formData.secondaryEmergencyContactPhone}
                                                    onChange={(e) => handleChange("secondaryEmergencyContactPhone", e.target.value)}
                                                    placeholder="Ej: 3151239876"
                                                    className="font-mono"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Contacto Principal</span>
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium text-foreground">
                                                    {formData.emergencyContactName || "Sin registrar"}
                                                    {formData.emergencyContactRelationship ? ` (${formData.emergencyContactRelationship})` : ""}
                                                </span>
                                                <span className="font-mono text-foreground">{formData.emergencyContactPhone || "—"}</span>
                                            </div>
                                        </div>
                                        {formData.secondaryEmergencyContactName && (
                                            <div className="pt-1.5 border-t border-border/30">
                                                <span className="text-[11px] text-muted-foreground block">Contacto Secundario</span>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-foreground">
                                                        {formData.secondaryEmergencyContactName}
                                                        {formData.secondaryEmergencyContactRelationship ? ` (${formData.secondaryEmergencyContactRelationship})` : ""}
                                                    </span>
                                                    <span className="font-mono text-foreground">{formData.secondaryEmergencyContactPhone || "—"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        {/* TAB 4: SALUD, INCLUSIÓN & SIMAT */}
                        <TabsContent value="health" className="space-y-4 m-0 text-xs">
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center gap-1.5 font-medium text-foreground pb-1 border-b border-border/40">
                                    <HeartPulse className="size-3.5 text-muted-foreground" />
                                    <span>Ficha Médica y Salud</span>
                                </div>

                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Grupo Sanguíneo y RH</Label>
                                            <Select
                                                value={formData.bloodType || "none"}
                                                onValueChange={(val) => handleChange("bloodType", val === "none" ? "" : val)}
                                            >
                                                <SelectTrigger className="font-mono">
                                                    <SelectValue placeholder="Seleccionar RH" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none" className="text-xs">Sin registrar</SelectItem>
                                                    {BLOOD_TYPES.map((rh) => (
                                                        <SelectItem key={rh} value={rh} className="text-xs font-mono">
                                                            {rh}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">EPS</Label>
                                            <Input
                                                value={formData.eps}
                                                onChange={(e) => handleChange("eps", e.target.value)}
                                                placeholder="Ej: Sanitas, Sura"
                                                className=""
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Régimen de Afiliación</Label>
                                            <Select
                                                value={formData.affiliationRegime}
                                                onValueChange={(val) => handleChange("affiliationRegime", val)}
                                            >
                                                <SelectTrigger className="">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {REGIMEN_OPTIONS.map((r) => (
                                                        <SelectItem key={r} value={r} className="text-xs">
                                                            {r}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Condición / Discapacidad</Label>
                                            <Input
                                                value={formData.disabilityType}
                                                onChange={(e) => handleChange("disabilityType", e.target.value)}
                                                placeholder="Ej: Visual, Auditiva, Ninguna"
                                                className=""
                                            />
                                        </div>
                                        <div className="col-span-2 flex items-center justify-between p-2.5 rounded-lg border border-border bg-muted/20">
                                            <div>
                                                <Label className="text-xs font-medium">Plan Individual de Ajustes Razonables (PIAR)</Label>
                                                <p className="text-[11px] text-muted-foreground">
                                                    Activar si el estudiante cuenta con adecuaciones pedagógicas formales.
                                                </p>
                                            </div>
                                            <Switch
                                                checked={formData.hasPiar}
                                                onCheckedChange={(val) => handleChange("hasPiar", val)}
                                            />
                                        </div>
                                        <div className="col-span-2 space-y-1">
                                            <Label className="text-xs">Alergias o Notas Médicas</Label>
                                            <Textarea
                                                value={formData.medicalNotes}
                                                onChange={(e) => handleChange("medicalNotes", e.target.value)}
                                                placeholder="Medicamentos, intolerancias, cuidados de emergencia..."
                                                className="min-h-[60px] text-xs resize-none"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">RH y EPS</span>
                                            <span className="text-foreground font-medium">
                                                {formData.bloodType || "Sin RH"} • {formData.eps || "Sin EPS"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Régimen</span>
                                            <span className="text-foreground">{formData.affiliationRegime || "—"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Discapacidad</span>
                                            <span className="text-foreground">{formData.disabilityType || "Ninguna"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Programa PIAR</span>
                                            <span className="text-foreground font-medium">
                                                {formData.hasPiar ? "Activo (Sí)" : "No"}
                                            </span>
                                        </div>
                                        <div className="col-span-2 pt-1 border-t border-border/30">
                                            <span className="text-[11px] text-muted-foreground block">Notas Médicas</span>
                                            <p className="text-muted-foreground mt-0.5 leading-relaxed">
                                                {formData.medicalNotes || "Sin observaciones médicas registradas."}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* SIMAT y Observaciones */}
                            <div className="space-y-2.5 p-3 rounded-lg border border-border bg-card/40">
                                <div className="flex items-center gap-1.5 font-medium text-foreground pb-1 border-b border-border/40">
                                    <FileText className="size-3.5 text-muted-foreground" />
                                    <span>Registro Nacional SIMAT y Observaciones</span>
                                </div>

                                {isEditing ? (
                                    <div className="space-y-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Código Nacional SIMAT</Label>
                                            <Input
                                                value={formData.simatCode}
                                                onChange={(e) => handleChange("simatCode", e.target.value)}
                                                placeholder="Ej: 10258963"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Observaciones Institucionales</Label>
                                            <Textarea
                                                value={formData.generalObservations}
                                                onChange={(e) => handleChange("generalObservations", e.target.value)}
                                                placeholder="Notas de matrícula, antecedentes pedagógicos..."
                                                className="min-h-[60px] text-xs resize-none"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            <div>
                                                <Label className="text-xs font-medium">Estado en el Sistema</Label>
                                                <span className="text-[11px] text-muted-foreground block">
                                                    {formData.isActive ? "Estudiante activo" : "Estudiante inactivo"}
                                                </span>
                                            </div>
                                            <Switch
                                                checked={formData.isActive}
                                                onCheckedChange={(val) => handleChange("isActive", val)}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Código SIMAT</span>
                                            <span className="font-mono text-foreground">{formData.simatCode || "No registrado"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[11px] text-muted-foreground block">Observaciones</span>
                                            <p className="text-muted-foreground mt-0.5 leading-relaxed">
                                                {formData.generalObservations || "Sin observaciones adicionales."}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Footer Minimalista */}
                <SheetFooter className="p-4 border-t border-border/40 bg-card/40 flex flex-row items-center justify-between gap-2 shrink-0">
                    {isEditing ? (
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancelEdit}
                                disabled={updateStudentMutation.isPending}
                            >
                                Cancelar
                            </Button>

                            <Button
                                size="sm"
                                onClick={handleSave}
                                disabled={updateStudentMutation.isPending || !formData.studentCode.trim()}
                                className="gap-1.5"
                            >
                                {updateStudentMutation.isPending ? (
                                    <>
                                        <Loader2 className="size-3.5 animate-spin" />
                                        <span>Guardando...</span>
                                    </>
                                ) : (
                                    <>
                                        <Save className="size-3.5" />
                                        <span>Guardar cambios</span>
                                    </>
                                )}
                            </Button>
                        </>
                    ) : (
                        <>
                            <SheetClose asChild>
                                <Button variant="outline" size="sm">
                                    Cerrar
                                </Button>
                            </SheetClose>

                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setIsWithdrawDialogOpen(true)}
                                    className="gap-1.5"
                                >
                                    <UserMinus className="size-3.5" />
                                    <span>Retiro Formal</span>
                                </Button>

                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setSelectedCourseGroupPublicId(assignedCourseId || "")
                                        setIsAssignModalOpen(true)
                                    }}
                                    className="gap-1.5"
                                >
                                    <School className="size-3.5" />
                                    <span>{assignedCourseId ? "Cambiar Curso" : "Asignar a Curso"}</span>
                                </Button>

                                <Button
                                    size="sm"
                                    onClick={() => setIsEditing(true)}
                                    className="gap-1.5"
                                >
                                    <Pencil className="size-3.5" />
                                    <span>Editar</span>
                                </Button>
                            </div>
                        </>
                    )}
                </SheetFooter>

                {/* Modal integrado de Asignación / Matrícula a Curso */}
                <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
                    <DialogContent className="sm:max-w-md bg-card border border-border">
                        <DialogHeader>
                            <DialogTitle className="text-base font-medium">
                                {assignedCourseId ? "Cambiar Curso Escolar" : "Asignar Estudiante a Curso"}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Asigna formalmente a <strong>{computedFullName}</strong> en un curso para el año {yearLabel}.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleAssignCourseSubmit} className="space-y-4 py-2 text-xs">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Curso de Destino *</Label>
                                <Select
                                    value={selectedCourseGroupPublicId}
                                    onValueChange={setSelectedCourseGroupPublicId}
                                >
                                    <SelectTrigger className="">
                                        <SelectValue placeholder="Seleccionar curso escolar..." />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-60">
                                        {courseGroups.length === 0 ? (
                                            <div className="p-3 text-xs text-center text-muted-foreground">
                                                No hay cursos escolares registrados para {yearLabel}.
                                            </div>
                                        ) : (
                                            courseGroups.map((cg) => (
                                                <SelectItem key={cg.id || cg.publicId} value={cg.publicId || cg.id} className="text-xs">
                                                    {cg.name} — {cg.academicGradeName || "Grado"} ({cg.enrolledStudentsCount ?? 0}/{cg.capacity || 35} cupos)
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Fecha de Matrícula</Label>
                                <Input
                                    type="date"
                                    value={enrollmentDate}
                                    onChange={(e) => setEnrollmentDate(e.target.value)}
                                    className="font-mono"
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Número de Matrícula o Folio (Opcional)</Label>
                                <Input
                                    value={enrollmentNumber}
                                    onChange={(e) => setEnrollmentNumber(e.target.value)}
                                    placeholder={academicYear ? `Ej: MAT-${academicYear}-042` : "Ej: MAT-042"}
                                    className="font-mono"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Observaciones de Matrícula (Opcional)</Label>
                                <Input
                                    value={enrollmentObservations}
                                    onChange={(e) => setEnrollmentObservations(e.target.value)}
                                    placeholder={`Ej: Matrícula regular año ${yearLabel}`}
                                    className=""
                                />
                            </div>

                            <DialogFooter className="pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsAssignModalOpen(false)}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={enrollStudentMutation.isPending || !selectedCourseGroupPublicId}
                                    className="gap-1.5"
                                >
                                    {enrollStudentMutation.isPending && (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    )}
                                    <span>Confirmar Asignación</span>
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Diálogo de Retiro Formal de Año Lectivo */}
                <StudentWithdrawDialog
                    student={student}
                    academicYear={academicYear}
                    open={isWithdrawDialogOpen}
                    onOpenChange={setIsWithdrawDialogOpen}
                    onSuccess={() => {
                        onStudentUpdated?.({
                            ...student,
                            yearEnrollmentStatus: "Withdrawn",
                            enrollmentStatus: "Withdrawn",
                            currentCourseId: undefined,
                            currentCourseName: undefined,
                        })
                        setAssignedCourseId(undefined)
                        setAssignedCourseName(undefined)
                    }}
                />

                {/* Diálogo de Inactivación / Eliminación */}
                <StudentDeleteDialog
                    student={student}
                    open={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}
                    onSuccess={() => {
                        onOpenChange(false)
                        onStudentUpdated?.({
                            ...student,
                            isActive: !(student?.isActive !== false),
                        })
                    }}
                />
            </SheetContent>
        </Sheet>
    )
}
