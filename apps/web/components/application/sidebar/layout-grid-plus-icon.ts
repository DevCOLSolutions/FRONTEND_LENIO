import { createLucideIcon } from "lucide-react"

/**
 * layout-grid-plus: lucide-react 1.22 no lo incluye, así que se define con la
 * misma estructura que usan sus íconos (tres cuadros y un signo más).
 */
export const LayoutGridPlus = createLucideIcon("layout-grid-plus", [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "a" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "b" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "c" }],
    ["path", { d: "M14 17.5h7", key: "d" }],
    ["path", { d: "M17.5 14v7", key: "e" }],
])
