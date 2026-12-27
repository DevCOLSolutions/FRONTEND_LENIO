/** Lenio Quality: un sello con visto bueno, con los colores de las piezas de Lenio Lab. */
export function LenioQualityIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <rect x="3" y="3" width="18" height="18" rx="4" fill="#1a3a5c" />
            <rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(45 12 12)" fill="#43907a" />
            <path d="m8.2 12.2 2.7 2.7 5-5.4" stroke="#ffb300" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}
