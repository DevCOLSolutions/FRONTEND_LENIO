"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
    WorkspaceDocumentSettings,
    WorkspaceDocumentNumberingConfig,
    WorkspaceDocumentVersioningConfig,
    WorkspaceDocumentIdentityConfig,
    WorkspaceDocumentQrConfig,
} from "@/types/settings/workspace-document-settings"

const DEFAULT_NUMBERING: WorkspaceDocumentNumberingConfig = {
    prefijoDefecto: "ACT",
    incluirAnio: true,
    formatoAnio: "YYYY",
    digitosConsecutivo: 3,
    separador: "-",
    reinicio: "anual",
    alcance: "por_tipo",
    siguienteConsecutivo: 1,
    prefijosPorTipo: {
        institutional: "ACT",
        academic: "PLA",
        evaluation: "EVAL",
        circular: "CIR",
        format: "FOR",
    },
}

const DEFAULT_VERSIONING: WorkspaceDocumentVersioningConfig = {
    habilitarVersionado: true,
    publicadasInmutables: true,
    requerirNotasCambio: true,
    requerirAprobacion: false,
    esquemaVersion: "decimal",
}

const DEFAULT_IDENTITY: WorkspaceDocumentIdentityConfig = {
    mostrarCodigo: true,
    mostrarVersion: true,
    mostrarFechaVigencia: true,
    mostrarEstado: false,
    mostrarAutorPropietario: true,
    mostrarInstitucion: true,
    posicionPredeterminada: "encabezado_derecha",
}

const DEFAULT_QR: WorkspaceDocumentQrConfig = {
    habilitarQr: true,
    nivelAcceso: "publico",
    mostrarLeyendaVerificacion: true,
    baseUrlVerificacion: "https://lenio.app/verify",
}

interface WorkspaceDocumentSettingsState {
    settings: WorkspaceDocumentSettings

    // Acciones de actualización
    updateNumbering: (config: Partial<WorkspaceDocumentNumberingConfig>) => void
    updateVersioning: (config: Partial<WorkspaceDocumentVersioningConfig>) => void
    updateIdentity: (config: Partial<WorkspaceDocumentIdentityConfig>) => void
    updateQr: (config: Partial<WorkspaceDocumentQrConfig>) => void
    resetToDefaults: () => void

    // Helpers
    generateSampleCode: (category?: string) => string
}

export const useWorkspaceDocumentSettingsStore = create<WorkspaceDocumentSettingsState>()(
    persist(
        (set, get) => ({
            settings: {
                workspaceId: "default",
                numeracion: DEFAULT_NUMBERING,
                versionado: DEFAULT_VERSIONING,
                identificacion: DEFAULT_IDENTITY,
                qr: DEFAULT_QR,
                updatedAt: new Date().toISOString(),
            },

            updateNumbering: (config) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        numeracion: { ...state.settings.numeracion, ...config },
                        updatedAt: new Date().toISOString(),
                    },
                })),

            updateVersioning: (config) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        versionado: { ...state.settings.versionado, ...config },
                        updatedAt: new Date().toISOString(),
                    },
                })),

            updateIdentity: (config) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        identificacion: { ...state.settings.identificacion, ...config },
                        updatedAt: new Date().toISOString(),
                    },
                })),

            updateQr: (config) =>
                set((state) => ({
                    settings: {
                        ...state.settings,
                        qr: { ...state.settings.qr, ...config },
                        updatedAt: new Date().toISOString(),
                    },
                })),

            resetToDefaults: () =>
                set({
                    settings: {
                        workspaceId: "default",
                        numeracion: DEFAULT_NUMBERING,
                        versionado: DEFAULT_VERSIONING,
                        identificacion: DEFAULT_IDENTITY,
                        qr: DEFAULT_QR,
                        updatedAt: new Date().toISOString(),
                    },
                }),

            generateSampleCode: (category?: string) => {
                const { numeracion } = get().settings
                const currentYear = new Date().getFullYear()
                const anioStr = numeracion.formatoAnio === "YY" ? String(currentYear).slice(-2) : String(currentYear)
                
                let prefijo = numeracion.prefijoDefecto
                if (category && numeracion.prefijosPorTipo[category]) {
                    prefijo = numeracion.prefijosPorTipo[category]!
                }

                const consecutiveStr = String(numeracion.siguienteConsecutivo).padStart(
                    numeracion.digitosConsecutivo,
                    "0"
                )

                const parts: string[] = [prefijo]
                if (numeracion.incluirAnio) {
                    parts.push(anioStr)
                }
                parts.push(consecutiveStr)

                return parts.join(numeracion.separador)
            },
        }),
        {
            name: "lenio-workspace-document-settings",
        }
    )
)
