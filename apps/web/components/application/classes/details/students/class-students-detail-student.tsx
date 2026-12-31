import { Button } from '@workspace/ui/components/button'
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@workspace/ui/components/sheet'
import React, { useState, useRef } from 'react'
import { DesempenoAcademico, Estudiante, getStudentStatusInfo } from '@/types/student'
import { Trash2, UserMinus, UserCheck, Loader2, Camera, Pencil, ChevronDown, ArrowRightLeft, Eye } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@workspace/ui/components/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@workspace/ui/components/collapsible'
import { TransferStudentsDialog } from './transfer-students-dialog'
import { formatDate, formatDateTime } from '@/lib/dateFormat'
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar'
import { desempenoConfig, sinNotasConfig } from './student-performance-config'
import { cn } from '@workspace/ui/lib/utils'
import { studentColor } from '@/lib/student-color'
import { StudentHistory } from './student-history'
import { ReactivateStudentsDialog } from './reactivate-students-dialog'
import { studentHistory } from '@/lib/student-history'
import { useStudentMovements } from '@/hooks/classes/use-student-movements'
import { useStudentTransfers } from '@/hooks/classes/use-student-transfers'
import { isTransferred, isWithdrawn } from '@/lib/student-active'
import { WithdrawStudentsDialog } from './withdraw-students-dialog'
import { EraseStudentIdentityButton } from "./erase-student-identity-button"
import { RemoveStudentsDialog } from './remove-students-dialog'
import { useRemoveStudentFromClass } from '@/hooks/classes/use-remove-student-from-class'
import { useUploadStudentPhoto, useDeleteStudentPhoto, useStudentPhotoUrl, getStudentPhotoSource } from '@/hooks/classes/use-student-photo'
import { EditStudentModal, DOCUMENT_TYPES } from './edit-student-modal'
import { ENDPOINTS } from '@/lib/api/endpoints'
import { useIsInstitutionalWorkspace } from '@/hooks/workspace/use-is-institutional-workspace'
import { studentNotices } from "@/lib/student-notices"
import { useIsConsultingClass } from "@/store/class-store"

export interface ClassStudentsDetailStudentProps {
    estudiante: Estudiante | null
    periodName?: string
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

/** Fila de dato: etiqueta a la izquierda, valor a la derecha. */
function DataRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="flex min-w-0 items-center justify-end gap-2 text-right font-medium">{children}</dd>
        </div>
    )
}

/** Fila de texto largo: la etiqueta arriba y el contenido debajo. */
function TextRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words">{children}</dd>
        </div>
    )
}

/** Sección plegable: el título va suelto y solo el contenido lleva cuadro con borde. El padre decide cuál está abierta (solo una a la vez). */
function Section({
    title,
    hint,
    open,
    onOpenChange,
    children,
}: {
    title: string
    hint?: string
    open: boolean
    onOpenChange: (open: boolean) => void
    children: React.ReactNode
}) {
    return (
        <Collapsible open={open} onOpenChange={onOpenChange} className="group/section">
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 py-2 text-left">
                <h3 className="text-sm font-medium text-foreground">{title}</h3>
                <span className="flex min-w-0 items-center gap-2">
                    {hint && <span className="truncate text-xs text-muted-foreground">{hint}</span>}
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/section:rotate-180" />
                </span>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <dl className="mt-1 divide-y divide-border rounded-lg border border-border bg-card px-4 text-sm">{children}</dl>
            </CollapsibleContent>
        </Collapsible>
    )
}

const ClassStudentsDetailStudent = ({
    estudiante,
    periodName,
    open: controlledOpen,
    onOpenChange: setControlledOpen,
}: ClassStudentsDetailStudentProps) => {
    const isConsulting = useIsConsultingClass()
    const isInstitutional = useIsInstitutionalWorkspace()
    const [internalOpen, setInternalOpen] = useState(false)
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isTransferOpen, setIsTransferOpen] = useState(false)
    const [isPhotoViewOpen, setIsPhotoViewOpen] = useState(false)
    // Solo una sección abierta a la vez; Rendimiento es la que se ve al entrar
    const [openSection, setOpenSection] = useState<string | null>("rendimiento")
    const fileInputRef = useRef<HTMLInputElement>(null)
    const { data: transfers = [] } = useStudentTransfers(
        estudiante?.id || estudiante?.studentId || estudiante?.nanoId,
        controlledOpen ?? internalOpen
    )
    const { data: movements = [] } = useStudentMovements(
        estudiante?.claseId,
        estudiante?.id || estudiante?.studentId || estudiante?.nanoId,
        controlledOpen ?? internalOpen
    )
    const history = studentHistory(transfers, movements)

    const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)
    const [isReactivateOpen, setIsReactivateOpen] = useState(false)
    const removeMutation = useRemoveStudentFromClass(estudiante?.claseId)
    const uploadPhotoMutation = useUploadStudentPhoto(estudiante?.claseId)
    const deletePhotoMutation = useDeleteStudentPhoto(estudiante?.claseId)

    const rawPhotoUrl = estudiante ? getStudentPhotoSource(estudiante) : null
    const photoSrc = useStudentPhotoUrl(rawPhotoUrl)

    const isControlled = controlledOpen !== undefined
    const open = isControlled ? controlledOpen : internalOpen

    const setOpen = (val: boolean) => {
        if (!val) {
            setIsConfirmingDelete(false)
            setOpenSection("rendimiento")
        }
        if (isControlled) {
            setControlledOpen?.(val)
        } else {
            setInternalOpen(val)
        }
    }

    if (!estudiante) return null

    const transferred = isTransferred(estudiante)
    const withdrawn = isWithdrawn(estudiante)
    const gone = transferred || withdrawn
    const target = { id: estudiante.id || estudiante.studentId || estudiante.nanoId || "", name: `${estudiante.nombre} ${estudiante.apellido}`, hasHistory: estudiante.hasHistory }

    const rawDesempeno = (estudiante.desempeno || "").toLowerCase()
    const hasGrade = (typeof estudiante.finalGrade === "number" ? estudiante.finalGrade : (typeof estudiante.promedio === "number" ? estudiante.promedio : 0)) > 0
    const desempeno = !hasGrade ? sinNotasConfig : desempenoConfig[rawDesempeno as DesempenoAcademico] || (
        estudiante.performanceLevel?.toLowerCase().includes("super") ? desempenoConfig.superior :
        estudiante.performanceLevel?.toLowerCase().includes("alt") ? desempenoConfig.alto :
        estudiante.performanceLevel?.toLowerCase().includes("basic") ? desempenoConfig.basico :
        desempenoConfig.bajo
    )
    const performanceLabel = hasGrade ? (estudiante.performanceLevel || desempeno.label) : sinNotasConfig.label
    const studentId = estudiante.id || estudiante.studentId || estudiante.nanoId
    const statusInfo = getStudentStatusInfo(estudiante.status ?? estudiante.isActive)
    const finalGrade = typeof estudiante.finalGrade === "number"
        ? estudiante.finalGrade
        : (typeof estudiante.promedio === "number" ? estudiante.promedio : 0)
    // Aprobado / reprobado lo define el backend; sin ese dato no se inventa un umbral
    const isPassing = typeof estudiante.isPassing === "boolean" ? estudiante.isPassing : null

    const docTypeObj = DOCUMENT_TYPES.find((d) => d.value === String(estudiante.documentType))

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !studentId) return

        if (file.size > 5 * 1024 * 1024) {
            studentNotices.photoTooBig()
            return
        }

        const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
        if (!validTypes.includes(file.type)) {
            studentNotices.photoFormat()
            return
        }

        try {
            await uploadPhotoMutation.mutateAsync({
                studentId,
                file,
                claseId: estudiante.claseId,
            })
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
        }
    }

    const handleDeletePhoto = async () => {
        if (!studentId) return
        await deletePhotoMutation.mutateAsync({
            studentId,
            claseId: estudiante.claseId,
        })
    }

    const handleRemove = async () => {
        if (!estudiante || !studentId) return

        try {
            await removeMutation.mutateAsync({ studentId, deleteHistory: Boolean(estudiante.hasHistory) })
            setOpen(false)
            setIsConfirmingDelete(false)
        } catch {
            // El mensaje de error ya es manejado por el hook useRemoveStudentFromClass
        }
    }

    // Dato que falta: en uno institucional queda pendiente; en uno personal solo se dice que no está
    const empty = isInstitutional
        ? <span className="font-normal text-warning">Pendiente</span>
        : <span className="font-normal text-muted-foreground">Sin registrar</span>
    const val = (v?: string | number | null) => (v !== undefined && v !== null && String(v).trim() !== "" ? v : empty)

    const guardian = [
        estudiante.guardianName,
        estudiante.guardianRelationship ? `(${estudiante.guardianRelationship})` : null,
    ].filter(Boolean).join(" ")
    const emergency = [estudiante.emergencyContactName, estudiante.emergencyContactPhone].filter(Boolean).join(" · ")

    return (
        <>
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden p-0 md:min-w-xl">
                    <SheetHeader className="border-b border-border p-6">
                        <div className="flex items-start gap-4">
                            <div className="group relative shrink-0">
                                <Avatar className="size-14">
                                    {photoSrc ? (
                                        <AvatarImage
                                            src={photoSrc}
                                            alt={estudiante.fullName || estudiante.nombre}
                                            className="object-cover"
                                        />
                                    ) : null}
                                    <AvatarFallback className="text-base font-medium" style={studentColor(estudiante.nombre, estudiante.apellido)}>
                                        {(estudiante.nombre?.[0] || "") + (estudiante.apellido?.[0] || "") || "E"}
                                    </AvatarFallback>
                                </Avatar>

                                {/* Al pulsar la foto: ver grande, cambiar o quitar */}
                                {!isConsulting && <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            disabled={uploadPhotoMutation.isPending || deletePhotoMutation.isPending}
                                            title="Foto del estudiante"
                                            aria-label="Opciones de la foto"
                                            className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/60 text-background opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100 disabled:opacity-50"
                                        >
                                            {uploadPhotoMutation.isPending || deletePhotoMutation.isPending ? (
                                                <Loader2 className="size-5 animate-spin" />
                                            ) : (
                                                <Camera className="size-5" />
                                            )}
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start">
                                        {photoSrc && (
                                            <DropdownMenuItem onSelect={() => setIsPhotoViewOpen(true)}>
                                                <Eye className="size-4" />
                                                Ver foto
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
                                            <Camera className="size-4" />
                                            {photoSrc ? "Cambiar foto" : "Subir foto"}
                                        </DropdownMenuItem>
                                        {estudiante.profilePictureUrl && (
                                            <>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem variant="destructive" onSelect={handleDeletePhoto}>
                                                    <Trash2 className="size-4" />
                                                    Quitar foto
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={handleFileChange}
                                />
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                                <SheetTitle className="break-words text-lg font-semibold">
                                    {`${estudiante.apellido} ${estudiante.nombre}`.trim()}
                                </SheetTitle>
                                <SheetDescription className="truncate text-xs text-muted-foreground">
                                    {[isInstitutional ? estudiante.codigo : null, `En la clase desde ${formatDate(estudiante.enrolledAtUtc || estudiante.creadoEn)}`].filter(Boolean).join(" · ")}
                                </SheetDescription>
                                {!isConsulting && <div className="flex flex-wrap items-center gap-2 pt-2">
                                    <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(true)}>
                                        <Pencil className="size-4" />
                                        Editar
                                    </Button>
                                    {!gone && (
                                        <>
                                            <Button type="button" variant="outline" onClick={() => setIsTransferOpen(true)}>
                                                <ArrowRightLeft className="size-4" />
                                                Trasladar
                                            </Button>
                                            <Button type="button" variant="outline" onClick={() => setIsWithdrawOpen(true)}>
                                                <UserMinus className="size-4" />
                                                Retirar
                                            </Button>
                                        </>
                                    )}
                                    {withdrawn && studentId && (
                                        <Button type="button" variant="outline" onClick={() => setIsReactivateOpen(true)}>
                                            <UserCheck className="size-4" />
                                            Reincorporar
                                        </Button>
                                    )}
                                    {(!estudiante.hasHistory || gone) && (
                                        <Button type="button" variant="destructive" size="icon" aria-label="Eliminar" title="Eliminar" onClick={() => setIsConfirmingDelete(true)}>
                                            <Trash2 className="size-4" />
                                        </Button>
                                    )}
                                </div>}
                            </div>
                        </div>
                    </SheetHeader>

                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-6">
                        {studentId && (
                            <div className="flex justify-end">
                                <EraseStudentIdentityButton studentId={studentId} name={target.name} onErased={() => setOpen(false)} />
                            </div>
                        )}
                        {withdrawn && (
                            <p className="rounded-lg border border-border px-4 py-3 text-sm text-muted-foreground">
                                {[estudiante.leftAtUtc ? `Retirado el ${formatDateTime(estudiante.leftAtUtc)}` : "Retirado", estudiante.leftByName ? `por ${estudiante.leftByName}` : null, estudiante.leftReason].filter(Boolean).join(" · ")}
                            </p>
                        )}
                        {!transferred && (
                            <Section
                                title="Rendimiento"
                                hint={periodName}
                                open={openSection === "rendimiento"}
                                onOpenChange={(o) => setOpenSection(o ? "rendimiento" : null)}
                            >
                                {estudiante.isTransferredGrade && estudiante.transferredFromClassName && (
                                    <p className="py-3 text-xs text-muted-foreground">La definitiva de este periodo viene de {estudiante.transferredFromClassName}.</p>
                                )}
                                <DataRow label="Nota final">
                                    <span className={cn("tabular-nums", isPassing === false && hasGrade && "text-destructive")}>
                                        {hasGrade ? finalGrade.toFixed(1) : "—"}
                                    </span>
                                </DataRow>
                                {!withdrawn && (
                                    <>
                                        <DataRow label="Aprobación">
                                            {!hasGrade || isPassing === null ? (
                                                <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                                    Sin evaluar
                                                </span>
                                            ) : isPassing ? (
                                                <span className="rounded-md bg-success-subtle px-2 py-0.5 text-xs font-medium text-success">Aprobado</span>
                                            ) : (
                                                <span className="rounded-md bg-destructive-subtle px-2 py-0.5 text-xs font-medium text-destructive">Reprobado</span>
                                            )}
                                        </DataRow>
                                        <DataRow label="Desempeño">
                                            <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", desempeno.className)}>
                                                {performanceLabel}
                                            </span>
                                        </DataRow>
                                    </>
                                )}
                                <DataRow label="Asistencia">
                                    <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-muted">
                                        <span
                                            className="block h-full rounded-full bg-primary"
                                            style={{ width: `${Math.min(100, Math.max(0, estudiante.asistencia ?? 0))}%` }}
                                        />
                                    </span>
                                    <span className="tabular-nums">{estudiante.asistencia ?? 0}%</span>
                                </DataRow>
                            </Section>
                        )}

                        <Section
                            title="Matrícula"
                            open={openSection === "matricula"}
                            onOpenChange={(o) => setOpenSection(o ? "matricula" : null)}
                        >
                            <DataRow label="Estado en la clase">
                                <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium", statusInfo.className)}>
                                    <span className={cn("size-1.5 shrink-0 rounded-full", statusInfo.dotClassName)} />
                                    {statusInfo.label}
                                </span>
                            </DataRow>
                        </Section>

                        <Section
                            title={isInstitutional ? "Identificación y contacto" : "Contacto"}
                            open={openSection === "identificacion"}
                            onOpenChange={(o) => setOpenSection(o ? "identificacion" : null)}
                        >
                            {isInstitutional && (
                                <DataRow label={docTypeObj?.label || "Documento"}>
                                    {docTypeObj && estudiante.documentNumber ? estudiante.documentNumber : empty}
                                </DataRow>
                            )}
                            <DataRow label="Correo"><span className="truncate">{val(estudiante.email)}</span></DataRow>
                            {isInstitutional && (
                                <>
                                    <DataRow label="Nacimiento">{estudiante.birthDate ? formatDate(estudiante.birthDate) : empty}</DataRow>
                                    <DataRow label="Ciudad">{val(estudiante.city)}</DataRow>
                                    <DataRow label="Dirección"><span className="truncate">{val(estudiante.address)}</span></DataRow>
                                </>
                            )}
                        </Section>

                        {isInstitutional && (
                            <Section
                                title="Acudiente y emergencia"
                                open={openSection === "acudiente"}
                                onOpenChange={(o) => setOpenSection(o ? "acudiente" : null)}
                            >
                                <DataRow label="Acudiente"><span className="truncate">{val(guardian)}</span></DataRow>
                                <DataRow label="Teléfono">{val(estudiante.guardianPhone)}</DataRow>
                                <DataRow label="Emergencia"><span className="truncate">{val(emergency)}</span></DataRow>
                            </Section>
                        )}

                        <Section
                            title={isInstitutional ? "Ficha médica y observaciones" : "Observaciones"}
                            open={openSection === "medica"}
                            onOpenChange={(o) => setOpenSection(o ? "medica" : null)}
                        >
                            {isInstitutional && (
                                <>
                                    <DataRow label="Grupo sanguíneo">{val(estudiante.bloodType)}</DataRow>
                                    <TextRow label="Condiciones y alergias">{val(estudiante.medicalNotes)}</TextRow>
                                </>
                            )}
                            <TextRow label="Observaciones generales">{val(estudiante.generalObservations)}</TextRow>
                        </Section>
                        {history.length > 0 && (
                            <Section
                                title="Historial"
                                // Para un trasladado es lo principal: abre de entrada
                                open={openSection === "traslados" || (transferred && openSection === "rendimiento")}
                                onOpenChange={(o) => setOpenSection(o ? "traslados" : null)}
                            >
                                <StudentHistory entries={history} />
                            </Section>
                        )}
                    </div>

                    <SheetFooter className="border-t border-border p-4">
                        <div className="flex w-full justify-end">
                            <SheetClose asChild>
                                <Button variant="outline">Cerrar</Button>
                            </SheetClose>
                        </div>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            <RemoveStudentsDialog
                open={isConfirmingDelete}
                onOpenChange={setIsConfirmingDelete}
                students={[target]}
                isPending={removeMutation.isPending}
                onConfirm={handleRemove}
            />

            <ReactivateStudentsDialog
                open={isReactivateOpen}
                onOpenChange={setIsReactivateOpen}
                claseId={estudiante.claseId}
                students={[target]}
                onReactivated={() => setOpen(false)}
            />

            <WithdrawStudentsDialog
                open={isWithdrawOpen}
                onOpenChange={setIsWithdrawOpen}
                claseId={estudiante.claseId}
                students={[target]}
                onWithdrawn={() => setOpen(false)}
            />

            {/* Foto en grande sobre un fondo oscurecido */}
            <Dialog open={isPhotoViewOpen} onOpenChange={setIsPhotoViewOpen}>
                <DialogContent className="w-auto max-w-[min(90vw,32rem)] gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-[min(90vw,32rem)]" showCloseButton>
                    <DialogTitle className="sr-only">Foto de {estudiante.nombre} {estudiante.apellido}</DialogTitle>
                    <DialogDescription className="sr-only">Vista ampliada de la foto del estudiante</DialogDescription>
                    {photoSrc && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={photoSrc}
                            alt={`${estudiante.nombre} ${estudiante.apellido}`}
                            className="max-h-[80vh] w-full rounded-lg object-contain shadow-2xl"
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Traslado a otra clase */}
            <TransferStudentsDialog
                open={isTransferOpen}
                onOpenChange={setIsTransferOpen}
                students={[estudiante]}
                currentClaseId={estudiante.claseId}
                onTransferred={() => setOpen(false)}
            />

            {/* Modal de edición completa del estudiante */}
            <EditStudentModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                estudiante={estudiante}
                claseId={estudiante?.claseId}
            />
        </>
    )
}

export default ClassStudentsDetailStudent
