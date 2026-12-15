/** Las cuatro piezas del logo de Lenio Lab (azul marino, verde, menta y amarillo); también las usa el cargador animado. */
export const LENIO_LAB_PIECES = [
    { id: "navy", fill: "#1a3a5c", rect: { x: 656, y: 643, width: 393, height: 192, rx: 38 } },
    {
        id: "mint",
        fill: "#97d8be",
        d: "M1123 643H1238A38 38 0 0 1 1276 681V1023A38 38 0 0 1 1238 1061H921A38 38 0 0 1 883 1023V908A38 38 0 0 1 921 870H1030A55 55 0 0 0 1085 815V681A38 38 0 0 1 1123 643Z",
    },
    {
        id: "green",
        fill: "#43907a",
        d: "M694 870H810A38 38 0 0 1 848 908V1040A57 57 0 0 0 905 1097H1011A38 38 0 0 1 1049 1135V1250A38 38 0 0 1 1011 1288H694A38 38 0 0 1 656 1250V908A38 38 0 0 1 694 870Z",
    },
    { id: "yellow", fill: "#ffb300", rect: { x: 1085, y: 1097, width: 191, height: 191, rx: 38 } },
] as const

export const LENIO_LAB_VIEWBOX = "656 643 620 645"

/** Logo oficial de Lenio Lab: cuatro piezas que encajan entre sí. */
export function LenioLabIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox={LENIO_LAB_VIEWBOX} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            {LENIO_LAB_PIECES.map((piece) =>
                "rect" in piece ? <rect key={piece.id} {...piece.rect} fill={piece.fill} /> : <path key={piece.id} d={piece.d} fill={piece.fill} />
            )}
        </svg>
    )
}
