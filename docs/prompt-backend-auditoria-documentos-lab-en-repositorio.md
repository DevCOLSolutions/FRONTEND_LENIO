# Prompt para el backend: auditoría para que los documentos de Lenio Lab aparezcan en el repositorio

Esto es una **auditoría, no una implementación**. No cambies código ni datos. Trabaja en una rama nueva `docs/auditoria-lab-en-repositorio` creada desde `origin/dev` (después de `git fetch`) y deja el informe en `docs/auditoria-documentos-lab-en-repositorio.md` del backend, con un resumen corto en tu respuesta.

## Lo que se quiere (decisión de producto)

Hoy los documentos de Lenio Lab (formatos, guías, talleres y tareas: `DocumentTemplate`, `api/v1/document-templates`) viven en su propia sección y **no** aparecen en el repositorio de archivos.
Una decisión anterior (`prompt-backend-repositorio-archivos-lenio.md`) dijo expresamente «no crees nodos de repositorio para estos documentos». **Esa decisión se revisa:** queremos que
una persona vea en el repositorio, junto a sus carpetas y archivos, los documentos que creó en Lenio Lab, con su ícono de documento de Lenio, y que pueda hacer con ellos lo mismo que con un archivo
(ver en su carpeta, moverlos a otra carpeta o a la carpeta de una clase, renombrarlos, mandarlos a la papelera y recuperarlos, compartirlos, marcarlos como favoritos, verlos en recientes y buscarlos).
Lo que **no** cambia: el contenido y el editor del documento siguen siendo de Lenio Lab (al abrir uno desde el repositorio se abre en el lienzo, como hoy).

## Lo que necesito saber (haz el análisis con el código, no de memoria)

1. **Estado actual, con rutas de archivo:**
   - Cómo se relacionan hoy `RepositoryNode`, `NodeType` (¿qué usa `NodeType.Document` hoy y quién lo crea?, aparece en `GetWorkspaceTrashQuery`), `DocumentTemplate` y `ClassPlan`. ¿Hay alguna columna o relación entre ellos?
   - Qué hace cada función del repositorio con un nodo y qué haría falta para que funcione con un documento de Lab: listar y breadcrumbs, mover, renombrar (`RenameNodeCommand`, recién hecho), papelera y restauración
     (hay un `prompt-backend-restaurar-documento.md` previo: léelo), borrado definitivo y purga, compartir, favoritos, recientes, búsqueda global, cuota de almacenamiento, permisos (`CanMutateNodeAsync`), aislamiento por workspace.
   - Qué pasa con las carpetas de clase y la galería de Lab (carpeta fija Galería): ¿los documentos de una clase deberían quedar en la carpeta de la clase?
2. **Opciones.** Evalúa al menos estas y dime cuál recomiendas y por qué:
   - **A. Nodo-índice:** cada `DocumentTemplate` tiene un `RepositoryNode` (tipo `Document`) que lo representa y apunta a él (`DocumentTemplateId` en el nodo, o al revés). El contenido sigue en la plantilla. Nombre, carpeta, papelera y favoritos viven en el nodo.
   - **B. Unificar:** el documento pasa a ser solo un nodo y la plantilla desaparece o se vuelve un detalle del nodo.
   - **C. Vista combinada:** el listado del repositorio mezcla en la respuesta nodos y plantillas como nodos «virtuales», sin crear filas nuevas.
   - Otra que veas mejor.
   Para cada una: cambios de modelo y de migración (**el sistema está desplegado pero todavía no tiene usuarios ni datos reales: lo que hay son datos de prueba que se pueden borrar o recrear. No diseñes migraciones complejas ni compatibilidad hacia atrás; elige la opción por ser la mejor a largo plazo, no por proteger datos**), endpoints que cambian de contrato, riesgo de dejar
   nombre/carpeta/papelera desfasados entre las dos tablas, impacto en rendimiento del listado, y esfuerzo aproximado (pequeño, mediano o grande).
3. **Preguntas abiertas** que el producto debe decidir antes de implementar. Por ejemplo: si se renombra o mueve en Lab, ¿se refleja en el repositorio y al revés?; ¿un documento de Lab cuenta para la cuota
   de almacenamiento?; ¿cómo se resuelven nombres repetidos entre un archivo y un documento en la misma carpeta?; ¿qué pasa con los `ClassPlan`?
4. **Qué le cambia al frontend** si se elige tu opción: lista de endpoints y campos nuevos o cambiados (por ejemplo, cómo sabrá el frontend que un nodo es de Lab y a qué documento abrir).
   Contexto del frontend: ya tiene los tipos `document`, `note` y `format` con ícono propio de Lenio y la marca «origen Lenio», y el menú «Nuevo» del repositorio ya crea documentos en blanco de Lab y abre el lienzo.

## Cómo entregarlo

- El informe en `docs/auditoria-documentos-lab-en-repositorio.md` con: estado actual, tabla comparando las opciones, recomendación, plan de cambio de modelo en pasos (sin migración de datos reales: basta con recrear los de prueba), preguntas abiertas y cambios para el frontend.
- No implementes nada, ni siquiera lo «fácil». Si algo del análisis exige ejecutar código o ver datos de la base, dilo y no lo hagas por tu cuenta.
- En tu respuesta, dime la rama, el commit, la opción que recomiendas y las 3 preguntas más importantes que debo responder.
