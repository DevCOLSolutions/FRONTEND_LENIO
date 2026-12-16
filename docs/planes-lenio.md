# Planes de Lenio: decisiones (2026-12-16)

Fuente de partida: `uselenio.com/plans`, el panel de facturación del frontend y el backend (`PlanCatalog.cs`, `StorageQuotaService`, catálogo de modelos de IA). Lo de abajo es lo decidido con el dueño del producto; donde difiere de la web actual, la web se corrige.

## Tabla final

| | **Lite** (gratis) | **Go** | **Pro** | **School** |
|---|---|---|---|---|
| Espacios personales | 1 | 3 | 7 | Un espacio institucional |
| Clases (por usuario, suma de todos sus espacios) | 2 | 5 | Ilimitadas | Ilimitadas |
| Formatos (por usuario, mismo conteo) | 3 | 12 | Ilimitados | Ilimitados |
| Estudiantes por clase | 60 | 60 | 60 | 60 |
| Almacenamiento | 500 MB | 10 GB | 30 GB | 20 GB base + 2 GB por plaza |
| Créditos de IA al mes | 10 | 30 | 100 | Sin IA por ahora |
| Modelo de IA | Rápido y económico | Intermedio | El más capaz | — |
| Contexto de trabajo de la IA | Sí, si la persona lo autoriza | Sí, si la persona lo autoriza | Sí, si la persona lo autoriza | — |
| Herramientas de la IA que escriben (con aprobación) | Sí | Sí | Sí | — |
| Agentes de IA | 1 (próximamente) | 3 (próximamente) | Ilimitados (próximamente) | — |
| Generación de imágenes | — | — | Sí (próximamente) | — |
| Gestión escolar, roles, administración | — | — | — | Sí, por plaza |

Los límites de clases y formatos cuentan solo las clases y formatos **activos**: archivar libera cupo y lo de la papelera no cuenta.

## Decisiones

1. **Contexto de trabajo de la IA: solo depende de la persona**, no del plan. Cualquier plan puede usarlo si la persona lo autoriza en el aviso. Lite se diferencia por créditos y por el modelo. Consecuencia: la web debe quitar "Modo sin contexto previo" de Lite y "IA que usa el contexto del espacio de trabajo" de Go; el aviso de consentimiento no cambia.
2. **Espacios personales: 1 / 3 / 7** (como ya está en el backend). La web, que decía 1 en los tres, se corrige.
3. **Límites de clases y formatos: se aplican en el backend** (hoy nada los aplica). Conteo por usuario sumando todos sus espacios personales, solo activos. Al llegar al tope se bloquea la creación con un mensaje que invita a mejorar el plan.
4. **Tope de estudiantes por clase: 60 para todos los planes** (la web decía 40 en Lite y Go). La web se corrige y el backend lo aplica si no existe.
5. **Modelos por plan se mantienen** (catálogo `minPlan` lite/go/pro) y se comunican como diferenciador.
6. **Herramientas de escritura de la IA: todos los planes**, con la limitación natural de modelo y créditos. Siempre con aprobación de la persona.
7. **Agentes y generación de imágenes:** se mantienen en los planes pero con la etiqueta "Próximamente" (supuesto a confirmar). Cambia la cantidad de agentes: Lite 1, Go 3, Pro ilimitados. La IA no los ofrece como algo disponible hoy.
8. **School: sin IA por ahora.** Consecuencia: en espacios institucionales la IA queda desactivada y no se puede activar; el interruptor del administrador ("Activar IA de Lenio") debe mostrarse como "Próximamente" en lugar de permitir activarla. La decisión anterior de que el administrador activa la IA por espacio institucional queda en pausa hasta que School tenga IA.

## Decisiones que siguen abiertas

- **Límites de clases y formatos de School:** no definidos.
- **Etiqueta "Próximamente" en agentes e imágenes:** confirmar que es lo que se quiere mostrar en la web y en el panel.
- **Precios:** no se tocan; los muestra la web (Go $4.990/mes, Pro $29.900/mes, School $12.900/mes por plaza según la página actual).
- **Nombre del límite para la IA:** que el texto de la guía de la IA no repita precios de memoria.

## Qué hay que cambiar

| Dónde | Cambio |
|---|---|
| Web `uselenio.com/plans` | Espacios 1/3/7; estudiantes 60; quitar "sin contexto previo" y "usa el contexto del espacio"; agentes Lite 1, Go 3, Pro ilimitados con "Próximamente"; imágenes con "Próximamente"; School sin IA; modelos por plan. |
| Backend | Aplicar límites de clases y formatos por usuario; tope de 60 estudiantes por clase; IA desactivada en institucionales; textos de plan del catálogo. Ver `prompt-backend-planes.md`. |
| Frontend | Panel de facturación muestra clases, formatos y estudiantes cuando el backend los exponga; "Activar IA" en institucional pasa a "Próximamente". |
| Guía de la IA | Texto de abajo. |

## Texto propuesto para la guía de producto de la IA

Reemplaza el párrafo "Créditos de IA y planes" de `conocimiento-ia-lenio.md` y de `lenio-producto.md`:

> **Créditos de IA y planes.** Conversar con la IA no gasta créditos; crear documentos con la IA sí. Todos los planes pueden usar el contexto del trabajo de la persona si ella lo autoriza. Los planes personales son:
> - **Lenio Lite (gratis):** 1 espacio de trabajo personal, 2 clases, 3 formatos, 500 MB de almacenamiento y 10 créditos de IA al mes, con el modelo rápido.
> - **Lenio Go:** hasta 3 espacios personales, 5 clases, 12 formatos, 10 GB y 30 créditos de IA al mes, con un modelo intermedio.
> - **Lenio Pro:** hasta 7 espacios personales, clases y formatos ilimitados, 30 GB y 100 créditos de IA al mes, con el modelo más capaz.
> - Todas las clases admiten hasta 60 estudiantes.
> - **Lenio School (instituciones):** un espacio institucional con gestión escolar, roles y permisos y administración centralizada, por plaza. Por ahora no incluye IA.
>
> Los agentes de IA (1 en Lite, 3 en Go, ilimitados en Pro) y la generación de imágenes (Pro) forman parte de los planes pero todavía no están disponibles: no los ofrezcas como algo que se pueda usar hoy. Los precios los muestra la página de planes; no los inventes ni los repitas de memoria.

Y en "Lo que todavía NO existe o NO puedes hacer", agregar: "En espacios institucionales de School no hay IA por ahora."
