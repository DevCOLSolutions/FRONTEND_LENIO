# Prompt para la IA del backend: renombrar la escala nacional y agregar su fuente legal

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Un solo commit en español, sin push.

## Qué cambiar

La escala que se siembra para el currículo colombiano hoy se llama **«Escala nacional (MEN) 1,0 a 5,0»**. Decisión del dueño: se llama **«Escala nacional 1,0 a 5,0»** (sin «MEN»), y su **descripción** guarda la fuente, porque el frontend la muestra en un tooltip junto al nombre:

- Nombre: `Escala nacional 1,0 a 5,0`
- Descripción: `Tomada del artículo 5 del Decreto 1290 de 2009, compilada en el artículo 2.3.3.3.3.5 del Decreto 1075 de 2015.`

1. En `GradingSystemTemplate` actualiza `ColombianMenDefaultName` y la `Description` del preset `co_men_5` (y renombra las constantes si quieres, sin romper el valor `co_men_5` del preset, que es un contrato con el modelo). Revisa dónde más se usa (`CurricularPolicyCatalog`, la semilla de espacios nuevos, la herramienta `create_grading_template`, el texto del preset, pruebas).
2. **Migración nueva** (no edites la ya aplicada `SeedColombianMenDefaultGradingTemplate`): actualiza las escalas ya existentes que **todavía tengan exactamente el nombre y la descripción antiguos** al nombre y descripción nuevos. Si la persona ya cambió el nombre o la descripción, no la toques. No cambies nada más de la escala (rango, niveles, predeterminada).
3. Guía y prompt de la IA (`lenio-producto.md`, `AiSystemPromptBuilder`, descripciones de herramientas): usa «Escala nacional 1,0 a 5,0» donde hoy diga «Escala nacional (MEN) 1,0 a 5,0». **La IA no cita decretos ni afirma cumplimiento normativo**: esa frase queda solo como dato en la descripción de la escala; la revisión legal de los textos de la IA se hace al final. El `presetLabel` «Escala nacional de desempeños» se queda.
4. Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
5. Pruebas actualizadas (textos exactos) y todas las suites en verde; `Lenio.Api` compila en Release.

## Entrega

Reporte breve: el commit, la migración y a cuántas escalas existentes afecta (cuántas filas actualiza), dónde cambiaste textos, la nueva `KnowledgeVersion` y las pruebas ejecutadas.
