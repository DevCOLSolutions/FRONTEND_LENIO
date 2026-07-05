export type DesempenoAcademico = "bajo" | "basico" | "alto" | "superior"

export type EstadoEstudiante = "al-dia" | "en-riesgo"

export interface Estudiante {
    // Identidad
    id: string
    nanoId: string
    nombre: string
    apellido: string
    codigo?: string

    // Académico
    promedio: number
    asistencia: number          // porcentaje 0-100
    desempeno: DesempenoAcademico

    // Estado
    estado: EstadoEstudiante

    // Relaciones
    claseId: string

    // Auditoría
    creadoEn: string
    modificadoEn: string
    creadoPor: string
}