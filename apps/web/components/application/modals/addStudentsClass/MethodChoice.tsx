import { externalLinks } from '@/lib/links'
import { Button } from '@workspace/ui/components/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog'
import { Sparkles, UserPlus } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type MethodChoiseProps = {
    setStep: (step: "method" | "manual" | "agent") => void
    data: {
        className: string
    }
}

const MethodChoice = ({ setStep, data }: MethodChoiseProps) => {
    return (
        <>
            <DialogHeader>
                <DialogTitle>
                    Añadir estudiantes a{" "}
                    <b>{data.className}</b>
                </DialogTitle>

                <DialogDescription>
                    Elige cómo deseas registrar los estudiantes en esta clase. <br />

                </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 ">
                <div
                    className="cursor-pointer transition-all hover:border-primary hover:scale-101 transition-all"
                    onClick={() => setStep("agent")}
                >
                    <div className="flex border rounded-xl p-2 hover:shadow-sm">
                        <div className="p-2">
                            <div className="rounded-lg bg-gradient-to-l from-amber-500/20 to-transparent p-3 border">
                                <Sparkles className="size-5 text-amber-500" />
                            </div>
                        </div>
                        <div className="flex gap-4 p-2">
                            <div className="">
                                <h3 className="font-semibold">
                                    Importar con Lenio
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Envía una fotografía, PDF, Excel o incluso
                                    una lista copiada. Lenio identificará los
                                    estudiantes automáticamente y preparará la
                                    importación para que solo tengas que
                                    confirmar.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    className="cursor-pointer  border rounded-xl hover:shadow-sm hover:scale-101 transition-all p-2"
                    onClick={() => setStep("manual")}
                >
                    <div className="flex gap-4 p-2">
                        <div className="rounded-lg bg-muted p-3 border">
                            <UserPlus className="size-5" />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-semibold">
                                Agregar manualmente
                            </h3>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Ingresa la información de un estudiante de
                                forma manual.
                            </p>
                        </div>
                    </div>
                </div>


            </div>

            <div className="text-xs text-muted-foreground w-full">
                Protege la privacidad de tus estudiantes. Registra únicamente la información necesaria y revisa nuestros{" "}
                <Link
                    href={externalLinks.ceti.terms}
                    target="_blank"
                    className="underline"
                >
                    Términos de Uso
                </Link>{" "}
                y{" "}
                <Link
                    href={externalLinks.ceti.privacy}
                    target="_blank"
                    className="underline"
                >
                    Política de Privacidad
                </Link>.
            </div>
            <DialogFooter>
                <Button onClick={close} variant="outline">Cancelar</Button>
            </DialogFooter>
        </>
    )
}

export default MethodChoice