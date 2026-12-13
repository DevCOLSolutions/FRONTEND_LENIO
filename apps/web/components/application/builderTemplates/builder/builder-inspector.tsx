import InspectorContainer from "../inspector/inspector-container"

export default function BuilderInspector() {
    return (
        <div className="w-72 border-l flex flex-col shrink-0 bg-background">
            <div className="h-11 border-b flex items-center px-4">
                <span className="text-sm font-medium">Propiedades</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                <InspectorContainer />
            </div>
        </div>
    )
}