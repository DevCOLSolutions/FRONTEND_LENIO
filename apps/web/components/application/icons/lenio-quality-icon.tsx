import { useId } from "react"

/** Lenio Quality: cintas entrelazadas, con los colores de Lenio. El mismo dibujo está en `public/iconos-lenio/lenio-quality.svg`. */
export function LenioQualityIcon(props: React.SVGProps<SVGSVGElement>) {
    // Cada copia en pantalla usa sus propios degradados: si compartieran nombre, ocultar una dejaría sin color a las otras.
    const id = useId()
    return (
        <svg viewBox="482 482 968 968" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <defs>
              <linearGradient id={`${id}-verde`} x1="520" y1="620" x2="960" y2="1240" gradientUnits="userSpaceOnUse"><stop stopColor="#3b8a75"/><stop offset=".25" stopColor="#54a48e"/><stop offset=".6" stopColor="#358069"/><stop offset="1" stopColor="#23695a"/></linearGradient>
              <linearGradient id={`${id}-verde-2`} x1="1000" y1="720" x2="1390" y2="1330" gradientUnits="userSpaceOnUse"><stop stopColor="#1f6350"/><stop offset=".25" stopColor="#5ba590"/><stop offset=".65" stopColor="#489a82"/><stop offset="1" stopColor="#2f7a67"/></linearGradient>
              <linearGradient id={`${id}-fondo`} x1="670" y1="560" x2="900" y2="660" gradientUnits="userSpaceOnUse"><stop stopColor="#266a57"/><stop offset="1" stopColor="#3a8a72"/></linearGradient>
              <linearGradient id={`${id}-fondo-2`} x1="1010" y1="1330" x2="1270" y2="1330" gradientUnits="userSpaceOnUse"><stop stopColor="#1f5a4b"/><stop offset="1" stopColor="#3d8f78"/></linearGradient>
              <linearGradient id={`${id}-lima`} x1="720" y1="900" x2="1300" y2="560" gradientUnits="userSpaceOnUse"><stop stopColor="#9fcb79"/><stop offset=".55" stopColor="#cbe6aa"/><stop offset="1" stopColor="#a3d07f"/></linearGradient>
              <linearGradient id={`${id}-lima-fondo`} x1="1290" y1="680" x2="1370" y2="950" gradientUnits="userSpaceOnUse"><stop stopColor="#82b35f"/><stop offset="1" stopColor="#a6d284"/></linearGradient>
              <linearGradient id={`${id}-menta`} x1="600" y1="1390" x2="1130" y2="1130" gradientUnits="userSpaceOnUse"><stop stopColor="#7cc0a8"/><stop offset=".4" stopColor="#72b59e"/><stop offset="1" stopColor="#93cfb9"/></linearGradient>
              <linearGradient id={`${id}-menta-fondo`} x1="540" y1="1050" x2="670" y2="1230" gradientUnits="userSpaceOnUse"><stop stopColor="#86c9b0"/><stop offset="1" stopColor="#5fa68d"/></linearGradient>
            </defs>
            <path d="M630 670C620 570 720 511 790 511C860 512 912 545 970 578L830 692C770 655 712 655 661 665Z" fill={`url(#${id}-fondo)`}/>
            <path d="M1262 630C1282 722 1274 780 1235 835L1345 975L1362 960C1410 880 1422 820 1410 730L1340 640Z" fill={`url(#${id}-lima-fondo)`}/>
            <path d="M1300 1262C1220 1280 1160 1268 1110 1243L1060 1240L960 1352C1040 1405 1090 1422 1150 1422C1230 1422 1270 1380 1300 1340Z" fill={`url(#${id}-fondo-2)`}/>
            <path d="M575 968C540 1030 505 1110 511 1165C515 1230 560 1290 670 1300L664 1272C655 1205 660 1150 684 1100L700 1090L590 960Z" fill={`url(#${id}-menta-fondo)`}/>
            <path d="M1180 938L1010 1110L1110 1242L1262 1086Z" fill="#f0b02c"/>
            <path d="M963 780L950 740L1105 665L1243 825L1290 875C1380 975 1422 1075 1421 1160C1420 1205 1405 1242 1380 1270L1270 1380C1220 1420 1140 1430 1070 1408C1190 1425 1278 1350 1274 1225C1270 1130 1225 1045 1152 966Z" fill={`url(#${id}-verde-2)`}/>
            <path d="M688 830L825 688L963 575C1050 520 1180 485 1265 550L1380 665C1440 740 1430 850 1360 963C1425 830 1415 710 1290 665C1180 640 1070 690 966 780L740 1003L660 858Z" fill={`url(#${id}-lima)`}/>
            <path d="M663 550C705 512 760 506 825 514C720 512 655 580 660 690C665 790 710 885 778 963L966 1153L940 1215L840 1255L828 1243L684 1100L640 1055C555 965 512 860 511 780C511 735 525 692 552 665Z" fill={`url(#${id}-verde)`}/>
            <path d="M511 1165C508 1100 535 1030 575 968C500 1110 515 1230 663 1270C770 1280 870 1240 966 1153L1018 1106Q1030 1095 1046 1095H1116Q1140 1095 1140 1119V1200Q1140 1212 1131 1221L1110 1243L970 1358C880 1425 745 1445 663 1380L550 1268C524 1240 511 1205 511 1165Z" fill={`url(#${id}-menta)`}/>
            <path d="M575 968C500 1110 515 1230 663 1270C770 1280 870 1240 966 1153C860 1262 760 1312 660 1298C540 1275 490 1130 575 968Z" fill="#a6dfc9"/>
        </svg>
    )
}
