import { Button } from '@workspace/ui/components/button'
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@workspace/ui/components/sheet'
import React from 'react'
import { DesempenoAcademico, Estudiante } from '@/types/student';
import { EllipsisIcon } from 'lucide-react';
import { formatDate } from '@/lib/dateFormat';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { desempenoConfig } from './class-students-list';
import { cn } from '@workspace/ui/lib/utils';



const ClassStudentsDetailStudent = ({ estudiante }: { estudiante: Estudiante }) => {
    const desempeno = desempenoConfig[estudiante.desempeno]
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                    <EllipsisIcon className="size-4" />
                </Button>
            </SheetTrigger>
            <SheetContent
                side="right"
                className="data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh]"
            >
                <SheetHeader>
                    <SheetTitle className='pt-2 text-xl font-medium flex items-center gap-2'>
                        <Avatar>
                            <AvatarImage src="" />
                            <AvatarFallback>{estudiante.nombre[0]! + estudiante.apellido[0]}</AvatarFallback>
                        </Avatar>
                        <h1 className='text-2xl font-medium'>{estudiante.nombre + ' ' + estudiante.apellido}</h1>
                    </SheetTitle>
                    <SheetDescription>
                        <p className='text-md text-muted-foreground'>Miembro de tu clase desde {formatDate(estudiante.creadoEn)}</p>
                    </SheetDescription>

                </SheetHeader>
                <div className="no-scrollbar overflow-y-auto ">

                    <div className="space-y-6">
                        {/* Información principal */}
                        <div className="grid grid-cols-2 gap-4 px-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Estado</p>
                                <p className="font-medium text-green-600">Al día</p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Promedio</p>
                                <p className="font-medium"> <span className={cn(
                                    "text-sm font-medium",
                                    estudiante.promedio < 3.0 && "text-destructive",
                                    estudiante.promedio >= 4.6 && "text-emerald-600"
                                )}>
                                    {estudiante.promedio.toFixed(1)}
                                </span></p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Desempeño</p>
                                <span className={cn(
                                    "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                    desempeno.className
                                )}>
                                    {desempeno.label}
                                </span>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Asistencia</p>
                                <p className="font-medium">96%</p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Último acceso</p>
                                <p className="font-medium">Hoy · 8:41 a. m.</p>
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Actividad */}
                        <div className="space-y-3 px-4">
                            <h3 className="font-medium">Actividad reciente</h3>

                            <div className="rounded-lg border p-3">
                                <p className="font-medium">📄 Taller de Álgebra</p>
                                <p className="text-sm text-muted-foreground">
                                    Entregado hace 2 horas.
                                </p>
                            </div>

                            <div className="rounded-lg border p-3">
                                <p className="font-medium">📝 Quiz de Funciones</p>
                                <p className="text-sm text-muted-foreground">
                                    Calificación obtenida: <strong>4.8 / 5.0</strong>
                                </p>
                            </div>

                            <div className="rounded-lg border p-3">
                                <p className="font-medium">📣 Publicación</p>
                                <p className="text-sm text-muted-foreground">
                                    Leyó el anuncio "Evaluación del viernes" hace 1 día.
                                </p>
                            </div>
                        </div>

                        <div className="border-t" />

                        {/* Seguimiento */}
                        <div className="grid grid-cols-2 gap-4 px-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Tareas entregadas</p>
                                <p className="font-medium">18 de 20</p>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground">Tareas pendientes</p>
                                <p className="font-medium text-amber-600">2</p>
                            </div>

                        </div>

                        <div className="border-t" />

                        {/* Observación IA */}
                        {/* <div className="rounded-lg border bg-muted/40 p-4">
                            <p className="mb-2 font-medium">✨ Resumen IA</p>

                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Juan ha mantenido un desempeño superior durante las últimas cuatro
                                semanas. Presenta una asistencia sobresaliente y entrega la mayoría
                                de sus actividades antes de la fecha límite. Se recomienda seguir
                                fortaleciendo su participación en trabajos colaborativos.
                            </p>
                        </div> */}
                    </div>
                </div>
                <SheetFooter>
                    {/* <Button type="submit">Save changes</Button> */}
                    <SheetClose asChild>
                        <Button >Cerrar</Button>
                    </SheetClose>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}

export default ClassStudentsDetailStudent