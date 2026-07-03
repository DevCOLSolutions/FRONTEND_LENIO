import { Sparkles, TrendingUp, TriangleAlert } from "lucide-react"

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@workspace/ui/components/card"

export function AIOverviewCard() {
    return (
        <Card className="col-span-1">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="border bg-gradient-to-l from-amber-500/20 to-transparent/10 text-primary rounded-md p-2">
                        <Sparkles className="size-4 text-amber-500" />
                    </div>

                    <div>
                        <CardTitle>Resumen de tus clases con IA</CardTitle>
                        <CardDescription className="text-xs">
                            Información importante detectada automáticamente.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-start gap-3">
                        <TriangleAlert className="text-amber-500 mt-0.5 size-4 shrink-0" />
                        <p className="text-sm">
                            <span className="font-medium">5 estudiantes</span> presentan un
                            rendimiento inferior al promedio.
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <TrendingUp className="text-emerald-500 mt-0.5 size-4 shrink-0" />
                        <p className="text-sm">
                            La clase <span className="font-medium">Matemáticas 8A</span> tuvo
                            una participación del <span className="font-medium">94%</span> esta
                            semana.
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <Sparkles className="text-primary mt-0.5 size-4 shrink-0" />
                        <p className="text-sm">
                            Se recomienda repasar <span className="font-medium">Ecuaciones
                                lineales</span> antes de iniciar el siguiente tema.
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <Sparkles className="text-primary mt-0.5 size-4 shrink-0" />
                        <p className="text-sm">
                            Hay <span className="font-medium">3 tareas</span> pendientes de
                            calificar.
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}