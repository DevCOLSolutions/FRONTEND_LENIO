import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { ROW_HEIGHT, ROW_OVERSCAN } from "./gradebook-layout"

export interface RowWindow {
    /** Primer índice de fila que se pinta (inclusive) */
    start: number
    /** Último índice de fila que se pinta (exclusive) */
    end: number
    /** Alto en px de las filas que quedan por encima de la ventana */
    topPad: number
    /** Alto en px de las filas que quedan por debajo de la ventana */
    bottomPad: number
}

interface Options {
    /** Contenedor que hace scroll vertical (contiene thead, tbody y tfoot) */
    containerRef: RefObject<HTMLElement | null>
    rowCount: number
    /** Si es false se pintan todas las filas */
    enabled: boolean
}

interface Metrics {
    rowHeight: number
    headerHeight: number
    footerHeight: number
}

/**
 * Calcula qué filas de la tabla hay que pintar según el scroll del contenedor.
 * Las filas fuera de la ventana se sustituyen por dos espaciadores (arriba y abajo),
 * de modo que la tabla conserva su alto total y el scroll se comporta igual.
 *
 * Supone filas de alto uniforme. El alto real se mide de una fila pintada; mientras no
 * haya ninguna se usa ROW_HEIGHT.
 */
export function useRowWindow({ containerRef, rowCount, enabled }: Options) {
    const [range, setRange] = useState({ start: 0, end: Math.min(rowCount, ROW_OVERSCAN * 3), rowHeight: ROW_HEIGHT })
    const metricsRef = useRef<Metrics>({ rowHeight: ROW_HEIGHT, headerHeight: 0, footerHeight: 0 })
    const rowCountRef = useRef(rowCount)
    const enabledRef = useRef(enabled)
    useLayoutEffect(() => {
        rowCountRef.current = rowCount
        enabledRef.current = enabled
    })

    const measure = useCallback(() => {
        const el = containerRef.current
        if (!el) return
        const count = rowCountRef.current

        if (!enabledRef.current) {
            setRange((prev) => (prev.start === 0 && prev.end === count ? prev : { ...prev, start: 0, end: count }))
            return
        }

        const sampleRow = el.querySelector<HTMLElement>("tbody tr:not([aria-hidden])")
        const measuredRow = sampleRow?.getBoundingClientRect().height ?? 0
        const metrics = metricsRef.current
        if (measuredRow > 0) metrics.rowHeight = measuredRow
        metrics.headerHeight = el.querySelector<HTMLElement>("thead")?.offsetHeight ?? 0
        metrics.footerHeight = el.querySelector<HTMLElement>("tfoot")?.offsetHeight ?? 0

        const { rowHeight, headerHeight } = metrics
        const first = Math.floor((el.scrollTop - headerHeight) / rowHeight)
        const last = Math.ceil((el.scrollTop + el.clientHeight - headerHeight) / rowHeight)
        const start = Math.max(0, first - ROW_OVERSCAN)
        const end = Math.min(count, Math.max(start, last + ROW_OVERSCAN))

        setRange((prev) =>
            prev.start === start && prev.end === end && prev.rowHeight === rowHeight ? prev : { start, end, rowHeight }
        )
    }, [containerRef])

    // Recalcular cuando cambia el número de filas o se activa/desactiva la ventana
    useLayoutEffect(() => {
        measure()
    }, [measure, rowCount, enabled])

    useEffect(() => {
        const el = containerRef.current
        if (!el || !enabled) return

        let frame = 0
        const schedule = () => {
            if (frame) return
            frame = requestAnimationFrame(() => {
                frame = 0
                measure()
            })
        }

        el.addEventListener("scroll", schedule, { passive: true })
        const observer = new ResizeObserver(schedule)
        observer.observe(el)
        return () => {
            el.removeEventListener("scroll", schedule)
            observer.disconnect()
            if (frame) cancelAnimationFrame(frame)
        }
    }, [containerRef, enabled, measure])

    /** Desplaza el contenedor lo mínimo necesario para que la fila quede visible (bajo cabecera y pie fijos). */
    const scrollToRow = useCallback(
        (index: number) => {
            const el = containerRef.current
            if (!el || !enabledRef.current) return
            const { rowHeight, headerHeight, footerHeight } = metricsRef.current
            const rowTop = index * rowHeight // relativo al inicio del cuerpo
            const rowBottom = rowTop + rowHeight
            const visibleTop = el.scrollTop
            const visibleBottom = el.scrollTop + el.clientHeight - headerHeight - footerHeight

            if (rowTop < visibleTop) {
                el.scrollTop = rowTop
            } else if (rowBottom > visibleBottom) {
                el.scrollTop = rowBottom - (el.clientHeight - headerHeight - footerHeight)
            }
        },
        [containerRef]
    )

    const { rowHeight } = range
    const window: RowWindow = enabled
        ? {
              start: Math.min(range.start, rowCount),
              end: Math.min(range.end, rowCount),
              topPad: Math.min(range.start, rowCount) * rowHeight,
              bottomPad: Math.max(0, rowCount - Math.min(range.end, rowCount)) * rowHeight,
          }
        : { start: 0, end: rowCount, topPad: 0, bottomPad: 0 }

    return { window, scrollToRow }
}
