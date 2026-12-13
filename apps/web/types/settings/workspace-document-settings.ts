export type DocumentNumberingScope = "global" | "por_tipo" | "por_formato"
export type DocumentNumberingReset = "nunca" | "anual" | "periodo_academico"

export interface WorkspaceDocumentNumberingConfig {
    prefijoDefecto: string           // ej: "ACT", "FOR", "CIR"
    incluirAnio: boolean              // ej: true -> "2026"
    formatoAnio: "YYYY" | "YY"       // ej: "2026" vs "26"
    digitosConsecutivo: number        // ej: 3 -> "001", 4 -> "0001"
    separador: string                // ej: "-", "/", "."
    reinicio: DocumentNumberingReset // "nunca", "anual", "periodo_academico"
    alcance: DocumentNumberingScope  // "global", "por_tipo", "por_formato"
    siguienteConsecutivo: number     // ej: 1
    prefijosPorTipo: Record<string, string> // ej: { institucional: "ACT", academico: "PLA", evaluacion: "EVAL", circular: "CIR" }
}

export type DocumentLifecycleState = "borrador" | "en_revision" | "aprobado" | "publicado" | "archivado"

export interface WorkspaceDocumentVersioningConfig {
    habilitarVersionado: boolean
    publicadasInmutables: boolean      // una versión publicada no se puede modificar directamente
    requerirNotasCambio: boolean       // obligatorio escribir notas al publicar una nueva versión
    requerirAprobacion: boolean        // requiere estado "aprobado" antes de pasar a "publicado"
    esquemaVersion: "decimal" | "semver" // "v1.0, v1.1" vs "v1.0.0"
}

export interface WorkspaceDocumentIdentityConfig {
    mostrarCodigo: boolean
    mostrarVersion: boolean
    mostrarFechaVigencia: boolean
    mostrarEstado: boolean
    mostrarAutorPropietario: boolean
    mostrarInstitucion: boolean
    posicionPredeterminada: "encabezado_derecha" | "encabezado_izquierda" | "pie_pagina"
}

export interface WorkspaceDocumentQrConfig {
    habilitarQr: boolean
    nivelAcceso: "publico" | "workspace" // público para verificar autenticidad; workspace requiere login
    mostrarLeyendaVerificacion: boolean  // "Escanea para verificar autenticidad"
    baseUrlVerificacion: string          // URL base para consulta (ej: "https://lenio.app/verify")
}

export interface WorkspaceDocumentSettings {
    workspaceId: string
    numeracion: WorkspaceDocumentNumberingConfig
    versionado: WorkspaceDocumentVersioningConfig
    identificacion: WorkspaceDocumentIdentityConfig
    qr: WorkspaceDocumentQrConfig
    updatedAt: string
}
