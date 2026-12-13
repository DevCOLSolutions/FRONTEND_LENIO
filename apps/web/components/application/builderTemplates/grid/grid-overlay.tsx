import { GridDefinition } from "@/types/builderTemplate/grid/grid-definition"

interface GridOverlayProps {
    grid: GridDefinition
    visible: boolean
}

export default function GridOverlay({
    grid,
    visible,
}: GridOverlayProps) {

    if (!visible) {
        return null
    }

    return (
        <div className="absolute inset-0 pointer-events-none border-r border-b">
            <div
                className="absolute inset-0 pointer-events-none border-r border-b"
                style={{ borderColor: "rgba(59, 130, 246, 0.20)" }}
            >
                <svg
                    className="absolute inset-0"
                    width={`${grid.usableWidthMm}mm`}
                    height={`${grid.usableHeightMm}mm`}
                    viewBox={`0 0 ${grid.usableWidthMm} ${grid.usableHeightMm}`}
                >
                    <defs>
                        <pattern
                            id="grid-pattern"
                            width={grid.columnWidthMm}
                            height={grid.config.rowHeightMm}
                            patternUnits="userSpaceOnUse"
                        >
                            <path
                                d={`M ${grid.columnWidthMm} 0 L 0 0 0 ${grid.config.rowHeightMm}`}
                                fill="none"
                                stroke="rgba(59, 130, 246, 0.35)"
                                strokeWidth="0.3"
                            />
                        </pattern>
                    </defs>

                    <rect
                        width="100%"
                        height="100%"
                        fill="url(#grid-pattern)"
                    />
                </svg>
            </div>
        </div>
    )
}