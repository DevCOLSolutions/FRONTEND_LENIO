# Plan: la IA crea el sistema de evaluación (plantilla de valoración) con aprobación

Parte de lo que falta para terminar **clases**. Complementa `plan-ia-crear-clase.md` y `prompt-backend-ia-crear-clase-evaluacion.md`.

## Problema

Toda clase necesita un sistema de evaluación. Si el espacio no tiene ninguna plantilla de valoración, hoy la IA solo dice que falta y da un enlace. Queremos que **la ayude a crearla ahí mismo**, con aprobación.

## Flujo

1. La persona pide crear una clase y el espacio no tiene plantilla de valoración.
2. La IA responde algo así: "Vemos que todavía no tienes un sistema de evaluación definido. Te ayudamos a crearlo." y propone la plantilla:
   - **Currículo colombiano:** propone directamente la **escala nacional de desempeños de 1,0 a 5,0** (Bajo, Básico, Alto, Superior), sin cuestionario. La persona aprueba o ajusta.
   - **Otro currículo, o si pide algo distinto** ("quiero una cualitativa"): un cuestionario corto con el tipo de escala, el rango y desde dónde se aprueba.
3. Aparece una **tarjeta de plantilla** con la escala dibujada por niveles de color.
4. Al aprobar, sale la confirmación (frases variadas) con un botón **"Crear la clase ahora"**, que le manda a la IA el mensaje de seguir con la clase pedida.
5. El enlace a **Preferencias académicas** se mantiene como salida para quien prefiera hacerlo a mano.

## Decisiones tomadas (por el dueño)

1. La primera versión de la plantilla va **sin categorías ni periodos**: solo nombre, tipo de escala, mínimo, máximo, aprobación, decimales y niveles de desempeño. Los periodos los define cada clase y las categorías con pesos se agregan después.
2. Para espacios colombianos la IA **propone la escala nacional directamente** en la tarjeta, sin cuestionario.
3. Es una herramienta más del conjunto de la IA, con la misma tarjeta, aprobación y confirmación que las demás.

## Herramienta

`create_grading_template` (escritura, requiere aprobación):

- `preset` opcional: `"co_men_5"` (escala nacional 1,0 a 5,0). Los umbrales de los niveles los define **el servidor**, no el modelo, y son los mismos que usa la siembra de la plantilla del MEN, para que haya una sola fuente de verdad.
- O parámetros propios: `name`, `scaleType` (`quantitative`, `qualitative`, `mixed`, `percentage`), `min`, `max`, `passing`, `decimalPlaces`, `performanceLevels`.
- `followUpMessage` opcional: el mensaje que el botón "Crear la clase ahora" enviará.
- `create_class` deja de ser solo un error cuando falta la plantilla: indica a la IA que ofrezca crearla.

## Tarjeta (`kind: "gradingTemplate"`)

- Nombre, tipo de escala, rango y nota para aprobar.
- La escala dibujada: una barra con los niveles (por ejemplo Bajo, Básico, Alto, Superior) con su rango y color de la paleta Lenio.
- Aviso "Será la plantilla por defecto de tu espacio" cuando aplique.
- Editable antes de aprobar: **nombre** y **nota para aprobar**.
- Botón de aprobar "Crear sistema de evaluación".

## Lo legal

- Se usa el Decreto 1290 solo como referencia de la escala nacional de desempeños. La interfaz dice **"Escala nacional de desempeños"** y no afirma que cumple ninguna norma: cada institución define su propio sistema de evaluación y la persona puede editar la plantilla.
- La redacción final de cualquier mención normativa se revisa con el abogado, como el resto de lo legal de la IA.

## Fases

| # | Fase | Quién |
|---|---|---|
| 1 | Prompt de backend: herramienta, preset, tarjeta, permisos, mensaje de `create_class` y botón de seguimiento. Ver `prompt-backend-ia-plantilla-evaluacion.md`. | Gemini |
| 2 | Frontend: tarjeta de plantilla con la escala dibujada, edición de nombre y aprobación, 7 frases de confirmación y botón "Crear la clase ahora". Preview local. | Yo |
| 3 | Prueba completa: pedir una clase en un espacio sin plantilla, aprobar la plantilla y seguir. | Ambos |

## Riesgos

- Permisos: en un espacio institucional solo quien puede gestionar plantillas puede aprobar; la IA no abre permisos nuevos.
- Una plantilla mal armada afecta a las clases que la usen: por eso los niveles de la escala nacional salen del servidor y toda plantilla propia se valida en servidor (rangos coherentes, niveles sin huecos ni cruces, aprobación dentro de la escala).
