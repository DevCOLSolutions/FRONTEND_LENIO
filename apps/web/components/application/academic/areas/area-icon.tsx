import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"
import { areaColor } from "@/lib/academic/area-evaluation"
import type { AreaItem } from "@/types/curriculum"

/** El ícono de un área, con el color que llevan sus clases. */
export function AreaIcon({ area }: { area: AreaItem }) {
    return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg text-white" style={{ backgroundColor: areaColor(area.order) }} aria-hidden="true">
            <WorkspaceIcon iconId={suggestClassEmojiId(area.name) ?? "book-open"} size={22} />
        </span>
    )
}
