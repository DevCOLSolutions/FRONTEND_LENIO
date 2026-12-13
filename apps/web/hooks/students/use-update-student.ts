import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { StudentResponse, UpdateStudentPayload } from "@/types/student"
import { sileo } from "sileo"

export interface UpdateStudentParams {
    studentId: string
    payload: UpdateStudentPayload
    claseId?: string | null
    workspaceId?: string | null
}

export function useUpdateStudent() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const defaultWorkspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? activeWorkspace?.id ?? ""

    return useMutation({
        mutationFn: async ({ studentId, payload, workspaceId }: UpdateStudentParams) => {
            const finalWsId = workspaceId || defaultWorkspaceId
            const sanitizedPayload: UpdateStudentPayload = {
                firstName: (payload.firstName || "").trim().toUpperCase(),
                middleName: payload.middleName?.trim().toUpperCase() || null,
                lastName: (payload.lastName || "").trim().toUpperCase(),
                secondSurname: payload.secondSurname?.trim().toUpperCase() || null,
                studentCode: payload.studentCode?.trim() || null,
                email: payload.email?.trim() || null,
                documentType: typeof payload.documentType === "number" ? payload.documentType : (Number(payload.documentType) || 0),
                documentNumber: payload.documentNumber?.trim() || null,
                documentIssueLocation: payload.documentIssueLocation?.trim() || null,
                documentIssueDate: payload.documentIssueDate || null,
                birthDate: payload.birthDate || null,
                birthLocation: payload.birthLocation?.trim() || null,
                gender: payload.gender || null,
                nationality: payload.nationality?.trim() || null,
                bloodType: payload.bloodType || null,
                rhFactor: payload.rhFactor || null,
                address: payload.address?.trim() || null,
                city: payload.city?.trim() || null,
                neighborhood: payload.neighborhood?.trim() || null,
                stratum: typeof payload.stratum === "number" ? payload.stratum : (payload.stratum ? Number(payload.stratum) : null),
                residenceZone: payload.residenceZone || null,
                fatherName: payload.fatherName?.trim() || null,
                fatherDocumentType: typeof payload.fatherDocumentType === "number" ? payload.fatherDocumentType : (Number(payload.fatherDocumentType) || 0),
                fatherDocumentNumber: payload.fatherDocumentNumber?.trim() || null,
                fatherPhone: payload.fatherPhone?.trim() || null,
                fatherEmail: payload.fatherEmail?.trim() || null,
                fatherOccupation: payload.fatherOccupation?.trim() || null,
                motherName: payload.motherName?.trim() || null,
                motherDocumentType: typeof payload.motherDocumentType === "number" ? payload.motherDocumentType : (Number(payload.motherDocumentType) || 0),
                motherDocumentNumber: payload.motherDocumentNumber?.trim() || null,
                motherPhone: payload.motherPhone?.trim() || null,
                motherEmail: payload.motherEmail?.trim() || null,
                motherOccupation: payload.motherOccupation?.trim() || null,
                guardianName: payload.guardianName?.trim() || null,
                guardianEmail: payload.guardianEmail?.trim() || null,
                guardianPhone: payload.guardianPhone?.trim() || null,
                guardianRelationship: payload.guardianRelationship?.trim() || null,
                guardianDocumentType: typeof payload.guardianDocumentType === "number" ? payload.guardianDocumentType : (Number(payload.guardianDocumentType) || 0),
                guardianDocumentNumber: payload.guardianDocumentNumber?.trim() || null,
                guardianAddress: payload.guardianAddress?.trim() || null,
                guardianOccupation: payload.guardianOccupation?.trim() || null,
                emergencyContactName: payload.emergencyContactName?.trim() || null,
                emergencyContactPhone: payload.emergencyContactPhone?.trim() || null,
                emergencyContactRelationship: payload.emergencyContactRelationship?.trim() || null,
                secondaryEmergencyContactName: payload.secondaryEmergencyContactName?.trim() || null,
                secondaryEmergencyContactPhone: payload.secondaryEmergencyContactPhone?.trim() || null,
                secondaryEmergencyContactRelationship: payload.secondaryEmergencyContactRelationship?.trim() || null,
                healthProvider: payload.healthProvider?.trim() || null,
                healthAffiliationRegime: payload.healthAffiliationRegime || null,
                disabilityType: payload.disabilityType?.trim() || null,
                hasPiar: payload.hasPiar ?? null,
                simatCode: payload.simatCode?.trim() || null,
                medicalNotes: payload.medicalNotes?.trim() || null,
                generalObservations: payload.generalObservations?.trim() || null,
                isActive: payload.isActive ?? null,
            }

            return await apiClient.put<StudentResponse>(
                ENDPOINTS.students.update(studentId),
                sanitizedPayload,
                {
                    workspaceId: finalWsId,
                    headers: {
                        "X-Workspace-Id": finalWsId,
                    },
                }
            )
        },
        onSuccess: (_data, variables) => {
            const targetClaseId = variables.claseId ?? routeParams?.claseId
            if (targetClaseId) {
                queryClient.invalidateQueries({ queryKey: ["estudiantes", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["clase", targetClaseId] })
            }
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["estudiante"] })
            sileo.success({
                title: "Estudiante actualizado",
                description: "Los datos del estudiante se han actualizado exitosamente.",
            })
        },
        onError: (error: any) => {
            const isConflict =
                error?.status === 409 ||
                error?.statusCode === 409 ||
                error?.response?.status === 409 ||
                error?.data?.status === 409 ||
                error?.detail?.includes("already exists") ||
                error?.data?.detail?.includes("already exists") ||
                error?.message?.includes("already exists") ||
                error?.message?.includes("Conflict")
            const msg = isConflict
                ? "Este código ya está en uso por otro estudiante en este espacio de trabajo."
                : (error?.data?.detail || error?.message || "No se pudo actualizar la información del estudiante.")
            sileo.error({
                title: isConflict ? "Conflicto de código" : "Error al actualizar",
                description: msg,
            })
        },
    })
}
