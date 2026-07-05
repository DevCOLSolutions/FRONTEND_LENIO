import { Button } from '@workspace/ui/components/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog'
import { Field, FieldLabel } from '@workspace/ui/components/field'
import { Input } from '@workspace/ui/components/input'
import { externalLinks } from '@/lib/links'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import React from 'react'

interface ManualMethodProps {
    setStep: (step: "method" | "manual" | "agent") => void
}
const ManualMethod = ({ setStep }: ManualMethodProps) => {
    return (
        <>
            <DialogHeader>

                <Button
                    variant="ghost"
                    size="sm"
                    className="w-fit -ml-2"
                    onClick={() => setStep("method")}
                >
                    <ArrowLeft className="mr-2 size-4" />
                    Volver
                </Button>

                <DialogTitle>
                    Agregar estudiante manualmente
                </DialogTitle>

                <DialogDescription>
                    Registra únicamente la información necesaria y revisa nuestros{" "}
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
                </DialogDescription>

            </DialogHeader>

            <div className="grid grid-cols-2 gap-4 ">

                <Field>
                    <FieldLabel>
                        Primer nombre <span className="text-red-500">*</span>
                    </FieldLabel>

                    <Input />
                </Field>

                <Field>
                    <FieldLabel>
                        Segundo nombre
                    </FieldLabel>

                    <Input />
                </Field>

                <Field>
                    <FieldLabel>
                        Primer apellido <span className="text-red-500">*</span>
                    </FieldLabel>

                    <Input />
                </Field>

                <Field>
                    <FieldLabel>
                        Segundo apellido
                    </FieldLabel>

                    <Input />
                </Field>

                <Field className="col-span-2">
                    <FieldLabel>
                        Correo electrónico
                    </FieldLabel>

                    <Input
                        type="email"
                        placeholder=""
                    />
                </Field>

            </div>

            <DialogFooter>

                <Button
                    variant="outline"
                    onClick={() => setStep("method")}
                >
                    Atrás
                </Button>

                <Button>
                    Agregar estudiante
                </Button>

            </DialogFooter>
        </>
    )
}

export default ManualMethod