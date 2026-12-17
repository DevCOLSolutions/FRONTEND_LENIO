# Prompt para la IA del backend: llamar «ejes» a los niveles de la estructura de evaluación

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Es un cambio **solo de lenguaje**: no toca contratos, rutas, códigos de error, nombres de clases ni de tablas.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Un solo commit en español, sin push.

## Por qué

En el producto la estructura de evaluación tiene tres niveles con estos nombres, que son los que ve la persona en la planilla y en el asistente para crearla:

| Nivel | Nombre en pantalla | Qué es |
| --- | --- | --- |
| Primer nivel | **Eje** | El gran criterio de valoración del periodo (por ejemplo «Talleres y Trabajos 40 %»). Pesa un porcentaje de la nota. |
| Segundo nivel | **Instrumento** | Agrupa actividades del mismo tipo dentro de un eje (talleres, tareas, evaluaciones, proyectos). |
| Hoja | **Actividad** | La tarea con fecha que recibe una calificación. |

En la guía y en los textos de la IA se escribió «categorías, actividades y pesos», que no es el nombre del producto. Decisión del dueño: se dice **ejes, instrumentos y actividades**.

## Qué cambiar (solo texto que ve la persona o que lee el modelo)

1. **`lenio-producto.md`:** en la tabla de «Escala de valoración y estructura de evaluación», la fila de la estructura pasa a «Qué se evalúa: los ejes, instrumentos, actividades y sus pesos en la planilla de calificaciones». Revisa el resto de la guía donde se hable de estructuras de evaluación, y agrega una frase corta que defina los tres niveles (eje, instrumento, actividad) con la tabla de arriba.
2. **`AiSystemPromptBuilder` y descripciones de herramientas o parámetros** que hablen de la estructura: mismos nombres. Nunca llames «categorías» a los ejes de la estructura.
3. **Mensajes de error y de resultado** de `EvaluationScheme.*` y de lo que construyas sobre estructuras: «eje», «instrumento», «actividad».
4. **Comentarios XML públicos** de los endpoints y DTOs de `evaluation-schemes` (por ejemplo `rootNodes`): si dicen «categorías», que digan «ejes».

## Qué NO cambiar

- **Las «categorías de evaluación» de la configuración de la clase** (`ClassEvaluationCategory`, `evaluationCategories` en `grading-setup`, `GradingCategoryTemplateItem`): es otro concepto, el que el asistente de la planilla usa para proponer los ejes iniciales. Si en la guía se mencionan (por ejemplo en el detalle de una clase), déjalas como «categorías de evaluación de la clase», sin mezclarlas con los ejes.
- Nombres de clases, entidades, tablas, columnas, rutas, propiedades JSON, códigos de error y nombres de herramientas y parámetros. Nada de migraciones.

## Verificación

- Busca `categorías`, `categoría`, `categoria` en la guía, el prompt, las descripciones de herramientas y los mensajes de `EvaluationSchemes`. En cada resultado decide: habla de la estructura de la planilla → cámbialo a eje/instrumento/actividad; habla de las categorías de evaluación de la clase o de la categoría de un documento → déjalo. Entrega en el reporte la lista de lo que dejaste y por qué.
- Actualiza las pruebas que comparen textos exactos.
- Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
- Todas las suites pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve: el commit, los archivos de texto cambiados, la lista de lo que dejaste sin cambiar y por qué, la nueva `KnowledgeVersion` y las pruebas ejecutadas.
