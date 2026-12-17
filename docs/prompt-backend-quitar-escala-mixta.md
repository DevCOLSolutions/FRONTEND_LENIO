# Prompt para la IA del backend: quitar el tipo de escala «mixta»

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Un solo commit en español, sin push.

## Por qué

La herramienta `create_grading_template` ofrece cuatro tipos de escala: `quantitative`, `qualitative`, `mixed` y `percentage`. «Mixta» (numérica + niveles de desempeño) no existe como tipo propio: se guarda como `Numeric`, y toda escala de Lenio puede tener niveles de desempeño. La pantalla de Preferencias académicas solo ofrece Numérica, Porcentual y Cualitativa. Decisión del dueño: **quitar `mixed`** para que la IA, la tarjeta y la pantalla hablen igual.

## Qué cambiar

1. En `CreateGradingTemplateTool`: quita `mixed` del `enum` del esquema JSON, de la lista de tipos válidos, de las validaciones y de los mensajes (por ejemplo «Necesitamos un tipo de escala válido: quantitative, qualitative, mixed o percentage» pasa a «quantitative, qualitative o percentage», y «escalas cualitativas o mixtas» pasa a «escalas cualitativas»). Los niveles de desempeño siguen siendo **obligatorios para `qualitative`** y **opcionales para `quantitative` y `percentage`**; ajusta la descripción del parámetro `levels` a eso.
2. **Compatibilidad:** si el modelo (o una propuesta ya guardada) todavía manda `mixed`, trátalo como `quantitative` en lugar de fallar, y deja una prueba que lo asegure. No cambies el valor ya guardado de ninguna escala existente.
3. Revisa el resto del backend (`AiSystemPromptBuilder`, `lenio-producto.md`, descripciones de herramientas, preset `co_men_5`, pruebas) y quita cualquier mención a escalas «mixtas». Que el texto diga que cualquier escala numérica o porcentual puede llevar niveles de desempeño, y que la cualitativa los necesita siempre.
4. Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
5. Pruebas actualizadas y todas las suites en verde; `Lenio.Api` compila en Release.

## Entrega

Reporte breve: el commit, dónde cambiaste textos y validaciones, cómo quedó la compatibilidad con `mixed`, la nueva `KnowledgeVersion` y las pruebas ejecutadas.
