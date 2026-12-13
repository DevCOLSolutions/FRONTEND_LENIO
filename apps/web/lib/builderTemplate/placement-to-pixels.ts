import { NodePlacement } from "@/types/builderTemplate/node/node-placement"
import { PixelGrid } from "@/types/builderTemplate/grid/pixel-grid"

export function placementToPixels(
    placement: NodePlacement,
    grid: PixelGrid
) {
    return {
        x: (placement.column - 1) * grid.columnWidthPx,
        y: (placement.row - 1) * grid.rowHeightPx,
    }
}