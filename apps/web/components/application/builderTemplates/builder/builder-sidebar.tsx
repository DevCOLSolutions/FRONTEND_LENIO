import { LayoutGrid, Library } from "lucide-react"

export default function BuilderSidebar() {
    return (
        <div className="w-64 border-r flex flex-col shrink-0 bg-background">
            <div className="flex border-b">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium border-b-2 border-primary text-primary">
                    <LayoutGrid className="size-4" />
                    Componentes
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm text-muted-foreground">
                    <Library className="size-4" />
                    Biblioteca
                </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
                <p className="text-xs text-muted-foreground text-center mt-8">
                    Paleta de componentes — pendiente (Fase 8.5)
                </p>
            </div>
        </div>
    )
}