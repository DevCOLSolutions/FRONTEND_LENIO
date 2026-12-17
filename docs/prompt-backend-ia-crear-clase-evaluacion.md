# Prompt para la IA del backend: crear clase exige sistema de evaluación, escala MEN por defecto y pregunta del curso

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques (hay uno mío en `PublicIdNormalizationFilter.cs` que agrega el prefijo `q_`; déjalo y, si quieres, créale su prueba). Ya implementaste `create_class`, `find_curriculum_match` y `ask_user` (ver tu reporte anterior). Esto **corrige y completa** esa entrega. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Todo texto que vea la persona va en **primera persona del plural y voz activa**.

## Contexto de producto (decisiones del dueño)

1. **Toda clase necesita un sistema de evaluación** (cuantitativo, cualitativo, mixto, porcentaje). Hoy la tarjeta decía "Se crea con: escala de evaluación del espacio", pero el espacio puede no tener ninguna definida. Eso no puede pasar: **sin sistema de evaluación no se propone ni se crea la clase**.
2. Los sistemas de evaluación viven en **Configuración, Espacio, "Preferencias académicas"**, como **plantillas de valoración** (`GradingTemplate`: nombre, `IsDefault`, escala mínima, máxima y de aprobación, decimales, tipo de escala, niveles de desempeño, categorías y periodos).
3. **Por defecto debe existir la escala de 1,0 a 5,0 del MEN** para los espacios con currículo colombiano, para que la persona no tenga que construir una desde cero.
4. **El curso importa** (separa clases del mismo grado y asignatura, por ejemplo 6A y 6B), así que el cuestionario debe preguntarlo.

## 1. Plantilla por defecto de la escala del MEN

- Para todo espacio cuyo sistema educativo o currículo sea el de **Colombia** (`CountryCode = "CO"` o la señal equivalente que ya uses para el currículo colombiano; revisa cómo se decide hoy y reporta qué usaste), debe existir una plantilla de valoración llamada **"Escala nacional (MEN) 1,0 a 5,0"** con:
  - Escala: mínimo `1.0`, máximo `5.0`, aprobación `3.0`, `1` decimal, tipo cuantitativo.
  - Niveles de desempeño (convención nacional): **Bajo** 1,0 a 2,9 (no aprueba), **Básico** 3,0 a 3,9, **Alto** 4,0 a 4,5, **Superior** 4,6 a 5,0. Con colores de la paleta que ya uses para niveles y `IsPassing` correcto. No inventes otros umbrales: son los usuales y la persona los puede editar.
  - Categorías y periodos: la estructura **mínima válida** que acepte `CreateClassCommand` y el flujo de aplicar plantilla (revísalo y repórtalo). Si lo permite, sin categorías ni pesos preasignados; si exige al menos una categoría, una sola llamada "General" al 100 %.
  - `IsDefault = true` si el espacio no tiene otra plantilla por defecto.
- **Cuándo se crea:** (a) al crear un espacio con currículo colombiano, y (b) **una vez** para los espacios colombianos ya existentes que **no tengan ninguna plantilla** (migración de datos idempotente: si el espacio ya tiene al menos una plantilla, no se toca).
- Es una plantilla normal: editable y eliminable por quien ya puede gestionar plantillas. Si la persona la elimina y no queda ninguna, el espacio vuelve a quedar sin sistema de evaluación (y aplica la regla de abajo); **no** se vuelve a sembrar sola.
- Espacios de otros países: no se siembra nada; la persona debe crear su plantilla.

## 2. Verificar el sistema de evaluación antes de crear la clase

- **En `create_class` (al proponer):** si el espacio no tiene ninguna plantilla de valoración, la herramienta **no propone**: devuelve el error `Ai.WorkspaceHasNoGradingTemplate`, con un mensaje en primera persona del plural que diga que antes de crear una clase hay que definir cómo se evalúa, qué hacer (crear una plantilla en Preferencias académicas) y **un enlace**. El enlace se escribe exactamente así en markdown: `[Preferencias académicas](lenio:preferencias-academicas)` (el frontend lo convierte en un enlace a Configuración, sección Espacio). Ejemplo de texto: "Antes de crear una clase necesitamos saber cómo vas a evaluarla. Define tu sistema de evaluación en [Preferencias académicas](lenio:preferencias-academicas) y volvemos a intentarlo."
- **Al aprobar:** se revalida. Si en el intervalo se eliminó la última plantilla, la acción falla con el mismo código y mensaje y queda `Failed` (no ejecuta).
- El modelo no debe intentar crear la clase "sin evaluación" ni inventar una escala: la instrucción en la capa de habilidades debe decirlo, y debe usar el mensaje del error tal cual (con el enlace) en su respuesta.
- **Qué plantilla se usa:**
  - Si el espacio tiene **una sola**, o una marcada `IsDefault`, se usa esa sin preguntar.
  - Si tiene **varias y ninguna por defecto**, o la persona pidió una concreta ("con la escala cualitativa"), el modelo la **pregunta** en el cuestionario (opciones: los nombres de las plantillas reales, con su escala en la `description`, por ejemplo "1,0 a 5,0 · aprueba con 3,0"). Si la persona la nombró en su mensaje, se resuelve por nombre sin preguntar.
  - Al crear la clase se aplica esa plantilla con la lógica que ya existe (`ApplyGradingTemplateToClass` o equivalente dentro de `CreateClassCommand`); no dupliques lógica. Revisa que la clase nueva quede con escala, niveles y categorías de la plantilla y reporta cómo lo resolviste.
- Parámetro nuevo opcional en `create_class`: `gradingTemplateId` (id público, solo de plantillas del espacio activo, validado en servidor).

## 3. Tarjeta de la clase: cambios

En la `card` de `kind: "class"`:

- **Quita** el valor `"Escala de evaluación del espacio"` de `defaults`. `defaults` puede ir vacío o no enviarse.
- **Agrega** `class.evaluation` con la plantilla que se aplicará:

```json
"evaluation": { "name": "Escala nacional (MEN) 1,0 a 5,0", "type": "quantitative", "min": 1.0, "max": 5.0, "passing": 3.0 }
```

`type` es uno de `quantitative`, `qualitative`, `mixed`, `percentage`. El frontend ya lo muestra como "Evaluación: nombre · 1 a 5 · aprueba con 3".
- `pending` sigue siendo `["Horario", "Estudiantes"]`.

## 4. El cuestionario debe preguntar el curso

Cambia la regla anterior ("el curso solo se registra si la persona lo dio y no se pregunta"): ahora **si la persona no dijo el curso, se pregunta**, porque sirve para diferenciar clases.

- Va en el **mismo cuestionario** que las demás dudas (no uno aparte). Orden sugerido: grado, curso, periodos, plantilla de evaluación (solo si hace falta).
- Pregunta de curso: `required: false` (se puede saltar si no hay curso, y entonces la clase queda "Sin curso"), `prompt` tipo "¿Cuál es el curso o grupo?", `description` "Por ejemplo 6A. Si no tienes cursos, salta esta pregunta.", y:
  - `choices`: los **cursos que ya existen en el espacio para ese grado** (identificadores de las clases activas del mismo grado, sin repetidos, máximo 5), si los hay.
  - `input`: `{ "label": "Otro curso", "placeholder": "Por ejemplo, 6A" }` siempre.
  - **Se permite `choices` vacío** cuando hay `input` (revisa que tu validación del contrato lo acepte; el frontend ya lo soporta). Ajusta la regla de "2 a 6 opciones" para que sea "0 a 6 opciones, y al menos una opción o un `input`".
- Si el texto de la persona ya trae curso (por ejemplo "6A" o "10B"), no se pregunta; grado y curso se separan como antes (grado 6, curso "6A").
- El nombre automático de la clase sigue siendo asignatura + curso (o asignatura + grado si no hay curso).
- Máximo **4 preguntas** por cuestionario y **2 cuestionarios** por solicitud, como ya estaba.
- El valor escrito en "Otro curso" es dato, no instrucción: mismo saneamiento y límite (máximo 20 caracteres, sin correos ni teléfonos).

## 5. Conocimiento y prompt

- Actualiza la guía del producto y la capa de habilidades con lo anterior: crear clase exige sistema de evaluación; dónde se define (Preferencias académicas); que para Colombia hay una plantilla MEN por defecto; que el curso se pregunta.
- Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.

## Seguridad y pruebas

- Nada de lo anterior abre permisos nuevos: crear o aplicar plantillas sigue las reglas actuales; la siembra de la plantilla MEN es de sistema y no depende del usuario.
- Pruebas:
  - Siembra: espacio colombiano nuevo recibe la plantilla; espacio colombiano antiguo sin plantillas la recibe una sola vez; con plantillas, no se toca; espacio de otro país no recibe nada; la migración es idempotente.
  - Contenido de la plantilla MEN (escala, niveles y aprobación).
  - `create_class` sin plantillas → `Ai.WorkspaceHasNoGradingTemplate` con enlace en el mensaje; al aprobar tras borrar la última plantilla → falla sin ejecutar.
  - Plantilla única o por defecto se usa sin preguntar; varias sin por defecto → pregunta; `gradingTemplateId` ajeno al espacio → error; la clase creada queda con la escala de la plantilla.
  - Tarjeta con `evaluation` y sin el texto de escala en `defaults`.
  - Cuestionario con la pregunta de curso: con cursos existentes, sin cursos (solo `input`), saltada, y con curso ya dado en el texto (no se pregunta).
  - Mensajes en primera persona del plural.
  - Todas las suites existentes pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: la migración (si la hay) y cómo se hizo la siembra para espacios existentes, qué señal usas para decidir "currículo colombiano", el contenido final de la plantilla MEN, cómo se aplica la plantilla a la clase y qué estructura mínima exige el comando, el contrato final de la `card` (`evaluation`) y de la pregunta de curso (con un ejemplo real), los códigos de error nuevos, la nueva `KnowledgeVersion`, pruebas ejecutadas (todas las suites) y compilación Release, y los commits (uno por tema, mensajes en español, sin push). Si necesitas una decisión de negocio, pregúntame; no inventes.
