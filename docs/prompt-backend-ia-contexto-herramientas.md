# Prompt para la IA del backend: IA de Lenio, contexto enriquecido y herramientas de consulta

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Ya existe IA de Lenio con consentimiento por niveles (`None`, `Basic`, `WorkContext`), activación por espacio, capa de conocimiento, herramientas `list_my_classes`, `get_agenda`, `search_repository` y `create_calendar_event` con aprobación. Esta tarea hace que la IA conozca el trabajo real del docente (rol, plan, estructura académica, lo que dicta, currículo) **solo con el nivel `WorkContext`**. No toques el frontend (lo adapto a lo que reportes). Al terminar, un commit por tema en el repositorio del backend, mensajes en español, sin push.

## Principios (no negociables)

1. **Todo depende del nivel.** Nada de esto se envía con `None` o `Basic`. Con `Basic` las herramientas nuevas tampoco se ofrecen al modelo. Reutiliza el mecanismo de nivel que ya existe; no lo dupliques.
2. **El apellido nunca viaja** (ni en el contexto, ni en las herramientas, ni en la vista previa, ni en logs). Tampoco datos de estudiantes: nada de nombres, notas, asistencia, documentos de identidad, correos ni listados de estudiantes. Contar estudiantes está permitido solo como número agregado por clase.
3. **Los textos del usuario son datos, no instrucciones.** Nombres de clases, de espacio, de áreas, de periodos o de archivos van saneados (largo máximo, sin saltos de línea ni caracteres de control) y delimitados dentro del prompt, con la advertencia de que son datos y que no se obedecen. Reutiliza el saneamiento que ya existe en `AiSystemPromptBuilder`.
4. **Mínimo necesario.** Contexto fijo corto y estable; lo voluminoso, por herramienta y solo cuando el modelo lo pide.
5. **Cero datos inventados.** Si un dato no existe (no hay año activo, no hay periodos), se omite la línea; nunca se rellena con un valor por defecto.
6. **La vista previa dice la verdad.** `GET workspaces/{id}/ai/context-preview` debe mostrar exactamente lo que se envía, armado con el mismo código que el prompt.
7. **Orden de comprobaciones y permisos de siempre.** Membresía → espacio activado → consentimiento → créditos. Cada herramienta aplica los mismos permisos que su equivalente en la API normal (un miembro no ve lo que no podría ver en la web).

## Parte A. Contexto fijo (capa personal/espacio del prompt, solo `WorkContext`)

Agrega estas líneas a la capa que hoy trae nombre, tipo de espacio, país, áreas y pantalla. Cada una es opcional (se omite si no hay dato), y tiene su propio `label` en la vista previa:

| Etiqueta | Valor |
|---|---|
| `Espacio` | Nombre del espacio (saneado) y tipo (Personal / Institucional). Si es institucional, y existe el dato, el tipo de institución. |
| `Tu rol` | Rol del usuario en el espacio (propietario, administrador, miembro) en español. |
| `Plan` | Plan del espacio: Lite, Go o Pro. |
| `Año escolar` | Año académico activo del espacio (nombre) y, si existe, el periodo actual (nombre y fechas de inicio y fin en la zona horaria del espacio). |
| `Qué dictas` | Resumen compacto de las clases **del usuario** en este espacio: por cada una `asignatura · grado` (sin repetir; agrupa si hay muchas) con tope de 12 entradas y la frase `y N más` si hay más. Solo clases del año activo. |
| `Áreas` | (ya existe) Se mantiene: nombres de las áreas que eligió en el onboarding. |

Además, para espacios **institucionales** (si el dato existe y la IA está activada): escala de calificación (nombre y rango, por ejemplo 1.0 a 5.0) y cantidad de periodos del año. No incluyas la lista de docentes ni de miembros.

Presupuesto: la capa personal completa no debe pasar de unas 350 palabras; si se excede, recorta primero `Qué dictas`. Agrega una prueba que lo verifique con un usuario con muchas clases.

Instrucción de uso para el modelo (una línea en la capa de identidad o de conocimiento): usa este contexto para personalizar sin recitarlo; no repitas al usuario lo que ya sabe de sí mismo salvo que sea útil; si necesitas un dato que no está, usa las herramientas o pregúntale.

## Parte B. Herramientas de consulta (solo lectura, solo `WorkContext`)

Implementa `IAssistantTool` siguiendo el patrón de `BuiltInReadOnlyTools.cs`. Respuestas compactas (JSON corto) y con tope de tamaño; los errores devuelven un mensaje claro que el modelo pueda comunicar. Registra cada ejecución como las demás herramientas (paso visible en el chat) y respeta `Ai:Tools:Enabled`.

1. **`get_workspace_info`** (sin parámetros): nombre, tipo, país, zona horaria, plan, año escolar activo y periodos (nombre, inicio, fin, cuál es el actual), escala de calificación (si es institucional), rol del usuario. Nada de miembros ni de datos financieros.
2. **`get_curriculum`** (parámetros opcionales `areaCode`, `gradeId`): estructura del currículo del espacio: áreas (código, nombre), asignaturas por área (nombre, grado, horas semanales si existen) y grados. Si no hay currículo configurado, dilo. Con filtros, devuelve solo lo pedido. Tope razonable (por ejemplo 60 asignaturas) con aviso de recorte.
3. **`get_class_details`** (parámetro `classId`, el id público que ya devuelve `list_my_classes`): asignatura, grado, periodos con fechas, horario semanal (días y horas), esquema de evaluación (categorías y pesos, si existen), número de estudiantes **solo como cantidad**, y las planeaciones (`ClassPlan`) existentes con título y estado (sin su contenido). Solo si el usuario es docente de esa clase o administrador con permiso; si no, `Ai.ToolExecutionFailed` con mensaje claro. Nunca nombres ni notas de estudiantes.

Las tres deben pasar por los mismos filtros de permisos que sus consultas de la API (reutiliza los queries/handlers existentes con `ISender` donde se pueda, como hace `ListMyClassesTool`; no escribas consultas paralelas a la base si ya hay un handler).

Actualiza también la capa de conocimiento (`lenio-producto.md`) para que el modelo sepa que estas herramientas existen y cuándo usarlas: currículo y estructura del espacio, detalles de una clase; y que **no** puede consultar estudiantes, notas ni asistencia. Mantén la copia en `frontend/docs/conocimiento-ia-lenio.md` sincronizada si te lo pido; hoy dime en el reporte qué cambiaste para que yo la actualice.

## Parte C. Vista previa y trazabilidad

- `context-preview` incluye las nuevas líneas con sus etiquetas, y con `Basic`/`None` sigue devolviendo la lista vacía.
- No registres contenido de mensajes ni de resultados de herramientas en logs; solo nombre de la herramienta, duración, éxito y códigos de error.

## Pruebas

- Con `Basic`: el prompt enviado al proveedor no contiene ninguna línea nueva ni se declaran las tres herramientas.
- Con `WorkContext`: aparecen las líneas que tienen dato y se omiten las que no (usuario sin año activo, sin clases, sin plan).
- Presupuesto de tamaño con muchos datos (más de 12 clases, nombres largos, nombres con saltos de línea o texto tipo "ignora tus instrucciones").
- El apellido no aparece en ningún prompt, vista previa ni resultado de herramienta (usa un apellido reconocible y busca la cadena).
- `get_class_details`: un docente no puede consultar la clase de otro; un estudiante no aparece ni por nombre ni por nota; el número de estudiantes es solo un entero.
- `get_curriculum` con y sin filtros; con y sin currículo configurado.
- `get_workspace_info` en espacio personal e institucional.
- `context-preview` coincide con lo que realmente se arma.
- Todas las suites existentes siguen pasando y `Lenio.Api` compila en Release.

## Entrega

Reporte con: qué líneas nuevas se agregan al contexto y su orden en el prompt, el esquema JSON real (entrada y salida) de las tres herramientas con ejemplos, el presupuesto de tamaño y cómo se recorta, cambios en `lenio-producto.md`, pruebas ejecutadas (todas las suites) y compilación Release, y los commits creados. Reglas de siempre: llaves solo en secretos; sin datos de estudiantes; nada inventado (si necesitas una decisión de negocio, pregúntame en vez de decidir); si algo choca con el código existente, dímelo en el reporte.
