import { cn } from "@workspace/ui/lib/utils"
import type { MoveOption } from "@/lib/academic/timetable-moves"
import type { GridLesson } from "./timetable-grid"

interface TimetableCellProps {
    lesson: GridLesson
    /** Sin esto, la clase solo se lee. */
    onClick?: () => void
    isPicked?: boolean
    /** Qué pasa si la clase elegida viene a este lugar. */
    option?: MoveOption | null
}

/** Una clase en la semana. Al ajustar a mano, se elige o se cambia con la que ya está elegida. */
export function TimetableCell({ lesson, onClick, isPicked, option }: TimetableCellProps) {
    const content = (
        <>
            <span className="line-clamp-2 text-sm font-medium text-foreground" title={lesson.title}>
                {lesson.title}
            </span>
            <span className="block truncate text-xs text-muted-foreground" title={lesson.subtitle}>
                {lesson.subtitle}
            </span>
            {option && <OptionText option={option} />}
        </>
    )
    if (!onClick) return <div>{content}</div>
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={isPicked}
            disabled={option?.kind === "blocked"}
            className={cn(
                "-m-1 block w-[calc(100%+0.5rem)] rounded-md border border-transparent p-1 text-left outline-none transition-colors",
                "enabled:cursor-pointer enabled:hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                isPicked && "border-primary bg-primary/10"
            )}
        >
            {content}
        </button>
    )
}

/** Un momento libre mientras hay una clase elegida. */
export function FreePlace({ option, onClick }: { option: MoveOption; onClick: () => void }) {
    if (option.kind === "blocked") return <OptionText option={option} />
    return (
        <button
            type="button"
            onClick={onClick}
            className="-m-1 block w-[calc(100%+0.5rem)] cursor-pointer rounded-md border border-dashed border-primary/50 p-1 text-left text-xs font-medium text-primary outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring"
        >
            Poner aquí
        </button>
    )
}

function OptionText({ option }: { option: MoveOption }) {
    return option.kind === "blocked" ? (
        <span className="block text-xs text-muted-foreground">{option.reason}</span>
    ) : (
        <span className="block text-xs font-medium text-primary">Cambiar</span>
    )
}
