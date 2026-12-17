# Prompt para la IA del backend: unificar los nombres (escala de valoración y estructura de evaluación) en la guía y en la IA

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Es un cambio **solo de lenguaje**: no toca contratos, rutas, códigos de error, nombres de clases ni de tablas.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Haz **un solo commit** en español, sin push.

## Por qué

La persona confunde dos cosas distintas. Hoy el producto usa "sistema de evaluación", "sistema de valoración" y "plantilla de valoración" para lo mismo, y además "evaluación" también nombra la planilla de calificaciones. Decisión del dueño: dos nombres, uno para cada cosa.

| Nombre en pantalla | Qué es | Antes se llamaba |
| --- | --- | --- |
| **Escala de valoración** | Cómo se califica: la escala (mínimo y máximo), desde dónde se aprueba, los decimales y los **niveles de desempeño** (Bajo, Básico, Alto, Superior). Es lo que en el código es `GradingSystemTemplate` / `GradingTemplate`. | "sistema de evaluación", "sistema de valoración", "plantilla de valoración", "sistema de calificación" |
| **Estructura de evaluación** | Qué se evalúa: las categorías, actividades y sus **pesos**, en la planilla de calificaciones. Es lo que en el código es `EvaluationScheme` (con `IsTemplate` cuando se guarda para reutilizar). | "esquema de evaluación", "estructura evaluativa", "plantilla de estructura" |

Regla de oro: **valoración = la escala; evaluación = la estructura.** La palabra "evaluación" nunca debe nombrar la escala, y "valoración" nunca debe nombrar la estructura. "Plantilla" solo se usa como segunda palabra para algo guardado y reutilizable ("guardar como plantilla"), nunca como nombre principal.

Concordancia en femenino: es **una** escala (la escala, definida, crearla, la predeterminada) y **una** estructura. Antes "sistema" era masculino ("definido", "crearlo"): revisa todos los adjetivos y pronombres.

## Qué cambiar (solo texto que ve la persona o que lee el modelo)

1. **`lenio-producto.md` y toda la guía de conocimiento:** reescribe cada mención con los dos nombres nuevos y agrega una sección corta "Escala de valoración y estructura de evaluación" con la tabla de arriba y dónde viven en el producto (Configuración → Espacio → Preferencias académicas, con dos tarjetas: Escalas de valoración y Estructuras de evaluación; y en cada clase, Configuración → Valoración y la pestaña Evaluaciones).
2. **Capa de habilidades y prompt del sistema** (`AiSystemPromptBuilder` y similares): mismas reglas. La primera frase cuando falta la escala pasa a: **"Vemos que todavía no tienes una escala de valoración definida. Te ayudamos a crearla."**
3. **Descripciones de herramientas y de parámetros para el modelo** (por ejemplo `create_grading_template`, `create_class`, `get_workspace_info` y el campo `gradingTemplates`, y las herramientas de estructuras si existen): que hablen de "escala de valoración" y "estructura de evaluación". **No cambies los nombres de las herramientas ni de sus parámetros** (`create_grading_template`, `gradingTemplateId`, etc.).
4. **Mensajes de error y de resultado que llegan a la persona:**
   - `Ai.WorkspaceHasNoGradingTemplate`: "Antes de crear una clase necesitamos saber cómo vas a calificarla. Define tu escala de valoración en [Preferencias académicas](lenio:preferencias-academicas) y volvemos a intentarlo."
   - Resultado de `create_grading_template`: `Summary = "Creamos tu escala de valoración."`
   - `Ai.GradingTemplateLimitReached`, `GradingTemplate.Forbidden`, `GradingTemplate.DuplicateName`, `GradingTemplate.NotFound` y cualquier otro mensaje de ese grupo: "escala de valoración" en lugar de "sistema" o "plantilla".
   - Los mensajes de `EvaluationScheme.*` hablan de "estructura de evaluación" en lugar de "esquema" o "plantilla de estructura" (por ejemplo "Ya tienes una estructura con ese nombre").
   - Si algún mensaje de validación de plantillas de valoración sigue en inglés (por ejemplo "Template name is required."), tradúcelo al español con la misma voz.
5. **Texto de las tarjetas** que arma el servidor (`card`): cualquier cadena legible. Los **valores de datos no cambian**: `kind: "gradingTemplate"`, el nombre del preset "Escala nacional (MEN) 1,0 a 5,0" y `presetLabel` "Escala nacional de desempeños" se quedan. El `label` del botón de seguimiento sigue siendo "Crear la clase ahora".
6. **Datos que siembra el sistema:** la descripción de la plantilla MEN ("Escala nacional de desempeños de 1,0 a 5,0.") ya habla de escala; déjala. Revisa descripciones o nombres de otras plantillas o estructuras sembradas y alinéalos.

## Qué NO cambiar

- Nombres de clases, entidades, tablas, columnas, rutas (`/grading-templates`, `/evaluation-schemes`), propiedades JSON, códigos de error (`GradingTemplate.*`, `EvaluationScheme.*`, `Ai.*`), nombres de herramientas y de parámetros. El frontend y los datos existentes dependen de ellos.
- Nada de migraciones.

## Verificación

- Busca en todo el repositorio (código, guía, `appsettings.example.json`, pruebas) las cadenas, sin distinguir mayúsculas ni tildes: `sistema de evaluación`, `sistemas de evaluación`, `sistema de valoración`, `sistemas de valoración`, `sistema de calificación`, `plantilla de valoración`, `plantillas de valoración`, `esquema de evaluación`, `estructura evaluativa`, `plantilla de estructura`. En cada resultado decide: texto de cara a la persona o al modelo → cámbialo; identificador de código, ruta o comentario técnico → déjalo. Entrega en el reporte la lista de lo que **dejaste** y por qué.
- Actualiza las pruebas que comparan textos exactos.
- Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
- Todas las suites pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: el commit, la lista de archivos de texto cambiados, la lista de cadenas que dejaste sin cambiar y por qué, la nueva `KnowledgeVersion` y las pruebas ejecutadas. Si algo es ambiguo entre "escala" y "estructura", pregúntame; no inventes.
