# Plan: crear una clase desde el chat de IA de Lenio

Primera herramienta de escritura "de contenido" después de los eventos. Va aparte de los eventos: tiene su **propia tarjeta**, su **propio cuestionario** cuando faltan datos, y se enfoca solo en clases (documentos completos quedan para después).

## Qué debe entender la IA

Ejemplo: "crea una clase para 6A de geometría".

| Dato | Se deduce | Cómo |
|---|---|---|
| Grado | 6.º | Del curso "6A" (el número) y del catálogo de grados del espacio (`get_curriculum`) |
| Curso / grupo | 6A | Del texto |
| Área | Matemáticas | Del catálogo del currículo del espacio: la materia "Geometría" pertenece al área "Matemáticas" |
| Asignatura | Geometría | Del texto, buscada en el catálogo; si no existe se propone crearla |
| Año escolar | el vigente | Del espacio, nunca se inventa |
| Nombre de la clase | "Geometría 6A" | Se arma solo: asignatura + curso (editable en la tarjeta) |
| Color | de la paleta Lenio | Por área, con un color distinto entre áreas; "aleatorio" pero estable: el mismo área da el mismo color dentro del espacio, y se evita repetir el de las clases ya existentes |
| Icono | el de la asignatura | Con el sugeridor que ya existe (`emoji-suggest`: matemáticas/geometría → 📐, química → 🧪…) |
| Periodos, escala y estructura de evaluación | los del espacio | Valores por defecto del año escolar y de la escala del espacio. No se piden en el chat |

Lo que **no** se deduce ni se inventa: horario, lugar y estudiantes. Se dejan vacíos y la tarjeta lo dice ("Luego puedes agregar el horario y los estudiantes").

## Cuándo pregunta la IA (cuestionario)

Solo cuando falta algo que no puede deducir con seguridad. Nunca más de 3 preguntas seguidas, con opciones para elegir.

| Falta o hay duda | Qué se pregunta | Opciones |
|---|---|---|
| No dijo el grado y el curso no lo aclara | "¿Para qué grado es?" | Los grados del espacio |
| La materia no está en el catálogo | "No encontramos Geometría en tu currículo. ¿La creamos o es parte de otra?" | Crear nueva · elegir una existente · cancelar |
| Materia en varias áreas | "¿En qué área va?" | Las áreas candidatas |
| Ya existe esa clase (mismo grado, curso, asignatura y año) | "Ya tienes Geometría 6A este año." | Crear otra igual · no crear |
| Tope del plan alcanzado | No pregunta: avisa con el mensaje del plan y enlaza a Planes | — |

Preguntas con respuesta sugerida se muestran **como tarjeta de preguntas** (chips para elegir) y no como texto libre, para que respondas con un toque.

## Propuestas de diseño del frontend (para elegir)

Todas con franja superior de color Lenio, el icono grande de la asignatura y el mismo estilo de botones. **Siempre diferenciadas de la tarjeta de evento**: aquí no hay bloque de fecha.

- **A. Tarjeta "carátula de cuaderno" (mi recomendación).** Franja con el color del área y el icono grande a la izquierda; título "Geometría 6A"; debajo, tres datos en fila con su etiqueta: **Área** Matemáticas · **Grado** 6.º · **Año** 2026. Pie con lo que se creará por defecto ("Periodos y escala del espacio") y una nota en gris sobre lo pendiente (horario y estudiantes). Botones "Crear clase" y "Descartar".
- **B. Tarjeta "ficha con insignias".** Fondo claro con borde del color del área, el icono en un círculo y los datos como insignias (Matemáticas, 6.º, 6A, 2026). Más compacta, menos llamativa.
- **C. Tarjeta "mini portada de clase".** Imita la tarjeta de clase de la lista de clases (la misma que ven después), para que se vea exactamente lo que van a tener. Muy coherente, pero repite más el diseño existente.

**Cuestionario (tarjeta de preguntas):** una pregunta a la vez en una tarjeta con borde neutro, el icono de interrogación, la pregunta, y las opciones como botones tipo chip; la respuesta elegida vuelve al chat como mensaje tuyo y la IA continúa. Estados: pendiente, respondida (se colapsa en una línea con tu respuesta) y vencida.

Después de aprobar: la tarjeta pasa a "Creamos la clase" con enlace "Abrir la clase", como el enlace a la agenda de los eventos.

Edición dentro de la tarjeta (antes de aprobar): poder cambiar nombre, color e icono con un toque, sin volver al chat. Lo marco como **fase 2** salvo que lo quieras desde el inicio.

## Backend (prompt para Gemini)

1. `create_class` (escritura, requiere aprobación): recibe `gradeLevelId` o `gradeText`, `courseIdentifier`, `areaId`/`subjectId` o `newAreaName`/`newSubjectName`, `name` opcional, `colorId`, `iconId`. Revalida todo al aprobar y reutiliza el comando de crear clase y el chequeo del tope del plan (`Plan.ClassLimitReached`).
2. Resolución de área y asignatura: una función de servidor que, dado el texto, busca en el catálogo del espacio con tolerancia a tildes y mayúsculas (Geometría = geometria) y devuelve candidatos con puntuación; el modelo no inventa ids.
3. `ask_user` (nueva, **solo lectura, sin aprobación**): el modelo la llama cuando necesita datos; el servidor devuelve un evento `question` con texto y opciones, y la conversación espera la respuesta. Máximo 3 preguntas por solicitud y 1 solicitud pendiente por conversación.
4. Color e icono por defecto calculados en el servidor (paleta Lenio, por área, evitando los colores de clases existentes); el icono sale de una tabla área/asignatura → icono. Hoy esa tabla vive en el frontend (`emoji-suggest`): propongo que el servidor **no** duplique la lista; manda `iconId` solo si lo conoce y, si no, el frontend sugiere con su tabla.
5. Tarjeta `card` con `kind: "class"` y `operation: "create"`, con `class: { name, area, subject, grade, course, year, colorId, iconId, defaults: [...], pending: [...] }`, más el chequeo de duplicado como `conflict`.
6. Todo en voz de primera persona del plural.

## Frontend (fase 2 del trabajo)

- Tarjeta de clase (la propuesta que elijas) y tarjeta de preguntas, con página de preview local (no se commitea).
- Soporte de `card.kind` para varios tipos de tarjeta (hoy solo evento).
- Respuesta a una pregunta: botón de opción → mensaje del usuario → el chat sigue.
- Tras aprobar, refrescar la lista de clases, la carpeta del repositorio y el contador del plan.

## Seguridad y límites

- Todo se valida en el servidor al aprobar; el modelo nunca decide permisos ni ids.
- Respeta tope de clases, años escolares cerrados y rol del usuario.
- Sin estudiantes, sin datos personales.
- Sin nada inventado: si el catálogo del espacio no tiene el grado, se dice y se pregunta.

## Orden

1. Elegir tarjeta (A, B o C) y confirmar el cuestionario con chips.
2. Yo hago las dos tarjetas en una preview local y las ves.
3. Prompt para Gemini con los contratos finales.
4. Frontend conectado al backend y prueba.

## Decisiones tuyas antes de seguir

1. ¿Tarjeta A, B o C?
2. ¿Edición de nombre, color e icono dentro de la tarjeta desde el inicio, o fase 2?
3. ¿El color "aleatorio" por área (mismo color para la misma área en el espacio, distinto entre áreas) o realmente distinto en cada clase?
4. Si el grado del curso es ambiguo (por ejemplo "A" sin número), ¿preguntar siempre?

## Decisiones tomadas (por el dueño)

1. Tarjeta **A** (carátula de cuaderno).
2. **Editar desde el inicio** nombre, color e icono dentro de la tarjeta; al aprobar se envían como `overrides`.
3. Color **distinto en cada clase**, al azar de la paleta Lenio (sin repetir el de la última clase). Lo elige el servidor.
4. **Grado y curso son cosas distintas.** Si el grado no está claro, se pregunta siempre. El curso ("6A") solo se guarda si la persona lo dio; muchas veces no hay.
5. **Prompt de backend primero**, y recién cuando la persona lo envíe, empiezan las previews: ver `prompt-backend-ia-crear-clase.md`.
6. **Periodos:** si la persona no dijo cómo se distribuyen, se pregunta siempre (primera opción: los del año escolar del espacio).
7. Componentes de shadcn: **Trace** para los pasos y búsquedas, **Questionnaire** para las preguntas (variante Radix, que es la del proyecto). Instalación aprobada.
