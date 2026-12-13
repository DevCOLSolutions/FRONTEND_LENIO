import { useState, useEffect } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { API_CONFIG } from "@/lib/config/api"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { sileo } from "sileo"

// Cache en memoria para no descargar repetidamente el mismo blob
const blobCache = new Map<string, string>()

export function resolvePhotoEndpointUrl(rawUrl?: string | null): string | null {
    if (!rawUrl) return null
    if (rawUrl.startsWith("blob:") || rawUrl.startsWith("data:")) return rawUrl

    // Si viene una URL absoluta de localhost del backend (ej. https://localhost:7140/api/v1/...)
    // reemplazar por ruta relativa para pasar por el reverse proxy de Next.js (evita error de SSL)
    if (rawUrl.includes("localhost:7140") || rawUrl.includes("localhost:5000") || rawUrl.includes("localhost:5001")) {
        try {
            const parsed = new URL(rawUrl)
            return parsed.pathname + parsed.search
        } catch {
            // fallback
        }
    }

    // Si ya es URL externa (Cloudflare R2, CDN, Unsplash, etc.)
    if (/^https?:\/\//i.test(rawUrl)) {
        return rawUrl
    }

    // Si empieza con /classes/ asegurar el prefijo /api/v1
    if (rawUrl.startsWith("/classes/")) {
        return `${API_CONFIG.BASE_URL}${rawUrl}`
    }

    // Si empieza con /api/v1
    if (rawUrl.startsWith("/")) {
        return rawUrl
    }

    return `${API_CONFIG.BASE_URL}/${rawUrl.replace(/^\/+/, "")}`
}

/**
 * Origen de la foto de un estudiante de una clase.
 * El backend puede devolver una ruta interna de almacenamiento (ej. "workspaces/.../photo.jpeg"),
 * que no es una URL: en ese caso la foto se pide al endpoint de la clase.
 */
export function getStudentPhotoSource(student: {
    profilePictureUrl?: string | null
    claseId?: string
    id?: string
    studentId?: string
    nanoId?: string
}): string | null {
    const url = student.profilePictureUrl
    if (!url) return null
    if (/^(https?:|blob:|data:)/i.test(url)) return url
    const studentId = student.id || student.studentId || student.nanoId
    return student.claseId && studentId ? ENDPOINTS.classes.studentPhoto(student.claseId, studentId) : null
}

/**
 * Hook para resolver y cargar de forma autenticada la foto de perfil del estudiante.
 * Si el backend tiene [Authorize] y requiere Bearer token, descarga el blob con el token
 * y crea una URL de objeto para que <AvatarImage> o <img> la desplieguen sin error 401.
 */
export function useStudentPhotoUrl(rawUrl?: string | null): string | undefined {
    const [photoSrc, setPhotoSrc] = useState<string | undefined>(() => {
        const resolved = resolvePhotoEndpointUrl(rawUrl)
        if (!resolved) return undefined
        if (blobCache.has(resolved)) return blobCache.get(resolved)
        if (/^https?:\/\//i.test(resolved) && !resolved.includes("localhost")) {
            return resolved
        }
        return undefined
    })

    const accessToken = useAuthStore((s) => s.accessToken)
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    useEffect(() => {
        const resolved = resolvePhotoEndpointUrl(rawUrl)
        if (!resolved) {
            setPhotoSrc(undefined)
            return
        }

        // Si ya es externa directa (CDN R2 público, etc.), usarla de inmediato
        if (/^https?:\/\//i.test(resolved) && !resolved.includes("localhost")) {
            setPhotoSrc(resolved)
            return
        }

        // Si ya está en caché
        if (blobCache.has(resolved)) {
            setPhotoSrc(blobCache.get(resolved))
            return
        }

        let isCancelled = false

        const fetchImage = async () => {
            try {
                const headers: Record<string, string> = {}
                if (accessToken) {
                    headers["Authorization"] = `Bearer ${accessToken}`
                }
                // El backend exige el espacio de trabajo para ubicar al estudiante (sin esto responde 400)
                if (workspaceId) {
                    headers["X-Workspace-Id"] = workspaceId
                }

                const res = await fetch(resolved, {
                    headers,
                    credentials: "include",
                })

                if (!res.ok) {
                    if (!isCancelled) setPhotoSrc(undefined)
                    return
                }

                // Si fue redirección a URL externa
                if (res.redirected && res.url && !res.url.includes("localhost")) {
                    blobCache.set(resolved, res.url)
                    if (!isCancelled) setPhotoSrc(res.url)
                    return
                }

                const blob = await res.blob()
                if (blob.size === 0) {
                    if (!isCancelled) setPhotoSrc(undefined)
                    return
                }

                const objectUrl = URL.createObjectURL(blob)
                blobCache.set(resolved, objectUrl)
                if (!isCancelled) {
                    setPhotoSrc(objectUrl)
                }
            } catch {
                if (!isCancelled) setPhotoSrc(undefined)
            }
        }

        fetchImage()

        return () => {
            isCancelled = true
        }
    }, [rawUrl, accessToken, workspaceId])

    return photoSrc
}

export interface UploadStudentPhotoParams {
    studentId: string
    file: File
    claseId?: string
}

export interface DeleteStudentPhotoParams {
    studentId: string
    claseId?: string
}

export function useUploadStudentPhoto(claseIdParam?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ studentId, file, claseId }: UploadStudentPhotoParams) => {
            const targetClaseId = claseId ?? claseIdParam ?? routeParams?.claseId
            if (!targetClaseId) {
                throw new Error("No se especificó el identificador de la clase.")
            }

            const formData = new FormData()
            formData.append("photo", file)

            const endpoint = ENDPOINTS.classes.studentPhoto(targetClaseId, studentId)
            const result = await apiClient.post<{
                success: boolean
                data: {
                    studentPublicId: string
                    classPublicId: string
                    photoUrl: string
                }
            }>(endpoint, formData, { workspaceId })

            return result
        },
        onSuccess: (_data, variables) => {
            const targetClaseId = variables.claseId ?? claseIdParam ?? routeParams?.claseId
            if (targetClaseId) {
                queryClient.invalidateQueries({ queryKey: ["estudiantes", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["clase", targetClaseId] })
            }
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            sileo.success({
                title: "Foto actualizada",
                description: "La foto de perfil del estudiante se ha subido correctamente.",
            })
        },
        onError: (error: any) => {
            const msg = error?.data?.detail || error?.message || "No se pudo subir la foto de perfil."
            sileo.error({
                title: "Error al subir la foto",
                description: msg,
            })
        },
    })
}

export function useDeleteStudentPhoto(claseIdParam?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ studentId, claseId }: DeleteStudentPhotoParams) => {
            const targetClaseId = claseId ?? claseIdParam ?? routeParams?.claseId
            if (!targetClaseId) {
                throw new Error("No se especificó el identificador de la clase.")
            }

            const endpoint = ENDPOINTS.classes.studentPhoto(targetClaseId, studentId)
            return await apiClient.delete(endpoint, { workspaceId })
        },
        onSuccess: (_data, variables) => {
            const targetClaseId = variables.claseId ?? claseIdParam ?? routeParams?.claseId
            if (targetClaseId) {
                queryClient.invalidateQueries({ queryKey: ["estudiantes", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["clase", targetClaseId] })
            }
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            sileo.success({
                title: "Foto eliminada",
                description: "Se ha removido la foto de perfil del estudiante.",
            })
        },
        onError: (error: any) => {
            const msg = error?.data?.detail || error?.message || "No se pudo eliminar la foto de perfil."
            sileo.error({
                title: "Error al eliminar la foto",
                description: msg,
            })
        },
    })
}
