interface BuilderInspectorProps {
    selectedNodeId: string | null
}

export default function BuilderInspector({ selectedNodeId }: BuilderInspectorProps) {
    return (
        <div className="w-72 border-l flex flex-col shrink-0 bg-background">
            <div className="h-11 border-b flex items-center px-4">
                <span className="text-sm font-medium">Propiedades</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                {selectedNodeId ? (
                    <p className="text-xs text-muted-foreground">
                        Nodo seleccionado: <span className="font-mono">{selectedNodeId.slice(0, 8)}</span>
                        <br />
                        Inspector — pendiente (Fase 9)
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground text-center mt-8">
                        Selecciona un componente para editar sus propiedades
                    </p>
                )}
            </div>
        </div>
    )
}