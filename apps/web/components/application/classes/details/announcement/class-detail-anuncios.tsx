"use client"

import React from 'react'
import ClassDetailHeaderContent from './class-detail-header-content-anuncios'
import { Clase } from '@/types/classes'
import { BookOpen, FileText, Users, ClipboardList, Pin, FolderOpen, ArrowUpRight } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar'
import { PublicacionInput } from './class-detail-input-anuncios'
import { useRouter } from 'next/navigation'

const mockAnuncios = [
    {
        id: "1",
        autor: "Andrés Castillo",
        fecha: "28 de junio de 2026",
        contenido: "Recuerden que el próximo viernes tenemos evaluación de los temas vistos en el período. Estudien los capítulos 3 y 4.",
        fijado: true,
    },
    {
        id: "2",
        autor: "Andrés Castillo",
        fecha: "25 de junio de 2026",
        contenido: "Subí los apuntes de la clase de hoy en la sección de Archivos. Cualquier duda me escriben.",
        fijado: false,
    },
    {
        id: "3",
        autor: "Andrés Castillo",
        fecha: "20 de junio de 2026",
        contenido: "La tarea de ejercicios de álgebra tiene fecha límite el martes 24. No olviden subirla.",
        fijado: false,
    },
]

const mockArchivosRecientes = [
    { id: "1", nombre: "Guía taller fracciones.pdf", fecha: "22 jun" },
    { id: "2", nombre: "Planeación bimestre 2.docx", fecha: "20 jun" },
    { id: "3", nombre: "Rúbrica evaluación.xlsx", fecha: "18 jun" },
]

const ClassDetailAnuncios = ({ clase }: { clase: Clase }) => {
    const router = useRouter()
    const basePath = `/w/${clase.workspaceId}/classes/${clase.nanoId}`

    const accionesRapidas = [
        { label: "Nueva tarea", icon: ClipboardList, path: `${basePath}/homeworks` },
        { label: "Nuevo archivo", icon: FolderOpen, path: `${basePath}/repository` },
        { label: "Ver estudiantes", icon: Users, path: `${basePath}/students` },
        { label: "Ver planeación", icon: BookOpen, path: `${basePath}/planning` },
    ]

    return (
        <div className="w-full h-full flex flex-col overflow-hidden">
            <ClassDetailHeaderContent clase={clase} />
            <div className="grid grid-cols-3 gap-4 p-4 flex-1 min-h-0">

                {/* Tablero de publicaciones */}
                <div className="col-span-2 flex flex-col gap-3 min-h-0 bg-sidebar border rounded-lg p-3">

                    {/* Publicaciones con scroll propio */}
                    <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
                        {mockAnuncios.map((anuncio) => (
                            <div
                                key={anuncio.id}
                                className="border rounded-xl bg-background p-4 flex flex-col gap-2 shrink-0"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="size-7">
                                            <AvatarFallback className="text-xs">
                                                {anuncio.autor.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-xs font-medium">{anuncio.autor}</p>
                                            <p className="text-xs text-muted-foreground">{anuncio.fecha}</p>
                                        </div>
                                    </div>
                                    {anuncio.fijado && (
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Pin className="size-3" />
                                            Fijado
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {anuncio.contenido}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Input fijo abajo */}
                    <div className="shrink-0">
                        <PublicacionInput clase={clase} />
                    </div>
                </div>

                {/* Panel lateral con su propio scroll */}
                <div className="col-span-1 flex flex-col gap-4 overflow-y-auto">
                    {/* Resumen de la clase */}
                    <div className="border rounded-xl p-4 bg-background flex flex-col gap-3">
                        <h3 className="text-sm font-medium">Resumen de la clase</h3>
                        <div className="flex flex-col gap-2">

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Período vigente</span>
                                <span className="font-medium">{clase.periodo ?? "—"}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Promedio del curso</span>
                                <span className="font-medium">{clase.cantidadEstudiantes ?? 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Estudiantes aprobados a la fecha</span>
                                <span className="font-medium">{clase.area ?? "—"}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Estudiantes en riesgo</span>
                                <span className="font-medium">{clase.grado ?? "—"}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Última actividad</span>
                                <span className="font-medium">{clase.año}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm mt-2">
                                <Button
                                    variant="secondary"
                                    className='w-full'
                                    onClick={() => router.push(`${basePath}/reports`)}
                                >
                                    Ver resumen completo <ArrowUpRight className='size-4' />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Acciones rápidas */}
                    <div className="border rounded-xl p-4 bg-background flex flex-col gap-3">
                        <h3 className="text-sm font-medium">Acciones rápidas</h3>
                        <div className="grid grid-cols-2 gap-1.5">
                            {accionesRapidas.map((accion) => (
                                <Button
                                    key={accion.label}
                                    variant="outline"
                                    className="gap-2 text-xs h-8 col-span-1"
                                    onClick={() => router.push(accion.path)}
                                >
                                    <accion.icon className="size-3.5" />
                                    {accion.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Archivos recientes */}
                    <div className="border rounded-xl p-4 bg-background flex flex-col gap-3">
                        <h3 className="text-sm font-medium">Archivos recientes</h3>
                        <div className="flex flex-col gap-2">
                            {mockArchivosRecientes.map((archivo) => (
                                <div
                                    key={archivo.id}
                                    className="flex items-center justify-between gap-2 cursor-pointer hover:bg-muted/50 rounded-lg px-1 py-1 transition-colors"
                                    onClick={() => router.push(`${basePath}/repository`)}
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="size-3.5 text-muted-foreground shrink-0" />
                                        <span className="text-xs truncate">{archivo.nombre}</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground shrink-0">
                                        {archivo.fecha}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <Button
                            variant="ghost"
                            className="text-xs h-7 text-muted-foreground justify-start px-1"
                            onClick={() => router.push(`${basePath}/repository`)}
                        >
                            Ver todos los archivos
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default ClassDetailAnuncios