import { Button } from '@workspace/ui/components/button'
import { DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog'
import { Input } from '@workspace/ui/components/input'
import { ArrowLeft, Send, Sparkles } from 'lucide-react'
import React from 'react'

interface AgentMethodProps {
    setStep: (step: "method" | "manual" | "agent") => void
}

const AgentMethod = ({ setStep }: AgentMethodProps) => {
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
                <DialogTitle>Agrega tus estudiantes con Lenio</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-3 ">
                {/* Mensaje del asistente */}
                <div className="flex gap-3 rounded-xl border bg-muted/40 p-4">
                    <Sparkles className="mt-0.5 size-4 text-primary shrink-0" />
                    <p className="text-sm text-muted-foreground">
                        Envíame la lista de estudiantes — puedes pegarla como texto,
                        arrastrar un archivo Excel, PDF o una foto de la lista.
                    </p>
                </div>

                {/* Input de chat con drag & drop */}
                <div className="rounded-xl border border-dashed p-4 flex flex-col gap-2 min-h-[120px] items-center justify-center text-center text-sm text-muted-foreground">
                    Arrastra un archivo aquí o escribe abajo
                </div>

                {/* Input */}
                <div className="flex gap-2">
                    <Input placeholder="Pega la lista o describe cómo quieres importar..." />
                    <Button size="icon">
                        <Send className="size-4" />
                    </Button>
                </div>
            </div>

            <DialogFooter>
                <Button variant="outline" onClick={() => setStep("method")}>
                    Atrás
                </Button>
            </DialogFooter>
        </>
    )
}

export default AgentMethod