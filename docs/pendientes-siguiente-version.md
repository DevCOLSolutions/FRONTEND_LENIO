# Pendientes para la siguiente versión

Cosas que se dejaron a propósito para después, porque lo actual funciona y no bloquea. Cada una dice por qué se aplazó y cómo retomarla.

## 1. Migrar las herramientas de la IA al molde común (backend)

**Estado.** El molde existe (`Features/AI/Tools/Common/`: `AiToolResultMapper`, `AiWorkspaceResolver`, `AiJsonArgs`, `AiProposalMetadata`, `ConfirmedWriteToolBase`, `AiCalendarToolHelpers`) y está documentado en `AGENTS.md` del backend («Cómo agregar una herramienta de IA»). Solo `delete_calendar_event` lo usa. Las **herramientas nuevas** ya deben nacer sobre el molde.

**Por qué se aplazó.** Las demás funcionan y tienen pruebas. Migrarlas es refactor puro, sin ganancia visible para la persona. Las grandes se achican poco (11 a 19 %) porque casi todo su código es lógica propia.

**Qué migrar, de menor a mayor riesgo, una por una** (con el prompt `prompt-backend-molde-herramientas-ia.md` como base; reglas: comportamiento idéntico, ninguna prueba existente se modifica, un commit por herramienta):
1. `update_calendar_event`
2. `create_calendar_event` (y retirar el envoltorio temporal `CreateCalendarEventTool.GetOptionalString` cuando nadie lo llame)
3. `create_grading_template`
4. `create_class` (antes, partir `ClassCreationAndQuestionnaireTools.cs`, de ~1.200 líneas, en un archivo por herramienta)
5. Herramientas de solo lectura viejas (`BuiltInReadOnlyTools`, `EnrichedReadOnlyTools`): pasarlas a primera persona del plural y voz activa, y darles `BuildTraceLabel` donde falte.

**Criterio para hacerlo.** Cuando se vaya a tocar de todos modos una de esas herramientas (nueva regla, bug), migrarla en ese momento en vez de hacer una pasada general.

## 2. Vínculo permanente entre la estructura de la clase y su plantilla (backend + frontend)

**Hoy.** El botón «Guardar como plantilla» de la planilla se oculta comparando contenido (ejes, pesos y número de actividades). Sirve, pero dos estructuras que solo difieran en subejes o pesos de actividades se ven iguales.

**Qué falta.** Que el servidor guarde a qué plantilla se guardó una estructura de clase (un campo en la estructura, por ejemplo `savedAsTemplateId`) y lo devuelva en el listado. Después el frontend deja de comparar y lee ese dato.

## 3. Exponer la ventana de 24 h de los eventos (backend + frontend)

**Hoy.** La regla «un evento terminado hace más de 24 h no se edita ni se elimina» (`Agenda.EventEnded`, `CalendarEventPolicy`) está en el servidor, y el frontend repite el número en `PAST_EVENT_LOCK_HOURS`.

**Qué falta.** Que el servidor mande en cada evento si está bloqueado (por ejemplo `isLocked`) y el frontend lo lea, para no mantener el 24 en dos sitios.

## 3b. Periodos de la clase: ajustes cortos (backend)

- **Ciclo rotativo:** si la clase tiene un ciclo con fecha de inicio propia, cambiar la fecha de inicio del periodo no mueve la agenda (sigue arrancando en la fecha del ciclo). Avisar en pantalla o hacer que el ciclo siga al periodo.
- **Huella de auditoría al quitar un periodo con datos:** hoy va como JSON dentro de `UserAgent` de `UserAuditLogs`. Pasarla a columnas propias si se quiere consultar o filtrar.
- **Aviso de «actividades fuera de rango»:** es aproximado (cuenta las ligadas a una tarea con fecha fuera del rango, porque la actividad no tiene fecha propia). Las tareas y la asistencia sí son exactas.
- **Herramienta de IA para modificar periodos** (nombre, peso, fechas; nunca borrar datos: quitar con datos lo confirma la persona en pantalla).

## 3c. Cierre de la feature de aislamiento entre espacios (frontend + backend)

La feature quedó desplegada el 2026-12-17. Lo que dejó abierto:

- **Filtros globales de base de datos por espacio (backend).** Aplazados a propósito: solo para entidades de un único espacio, nunca para agenda unificada, repositorio compartido, planes de estudio de plantilla ni membresías. Los trabajos en segundo plano y las pruebas necesitarían `IgnoreQueryFilters()` explícito.
- **Pruebas de caché con Redis real.** La suite usa una caché en memoria; la invalidación por `Slug` solo está probada en su lógica, no contra Redis.
- **Menores deducidos del código:** el trabajo de purga de tareas en papelera no revisa referencias antes de borrar en R2 (igual que el del repositorio, ya corregido); el trabajo de auditoría de tokens escribe el token en un mensaje de error.

## 3d. Seguridad y operación del servidor

- **Rotar credenciales.** Ninguna clave aparece en el historial de git de los dos repositorios (se buscó por patrón, sin imprimirlas). Se rotan por precaución las que se copiaron entre el computador y el servidor o pasaron por pantalla: llaves de Gemini, Google (secreto del cliente), Resend, R2 (token principal y el de copias), secreto de los tokens de sesión y contraseña de la base. Se cambian en el panel de cada proveedor y se actualiza el `.env` del servidor.
- **Límite de intentos de acceso** (inicio de sesión, recuperación, invitaciones).
- **Registro y alertas** (qué se guarda, quién lo mira, aviso si la API cae).
- **Despliegue automático de la web** (la integración de Vercel con GitHub no despliega al hacer push; hoy se hace con `npx vercel --prod`).
- **Verificar la escala del 90 %** de la interfaz en producción.

## 4. Decisiones abiertas

- **Texto legal de la IA** (consentimiento y redacción): al final, cuando terminen de revisar los abogados.
- **Revisar código muerto** de lo reemplazado en valoraciones (por ejemplo `grading-settings-sheet.tsx`): solo mirar y confirmar antes de borrar.

## 4b. Miembros e invitaciones: faltantes (no son parte de la feature de invitación)

- **No hay panel para administrar miembros** (frontend + revisar backend): falta ver la lista, **cambiar el rol** y **eliminar a un miembro** de un espacio. Hoy solo se puede invitar.

## 4c. Año escolar: faltantes

- **Al cerrar un año con clases, las clases deben pasar a «Terminada»** (backend + frontend). Hoy una clase solo tiene los estados activa y archivada, y cerrar el año no toca las clases. Falta definir el estado «Terminada» (qué permite y dónde se ve) y que el cierre del año la aplique. Un año sin clases no se cierra.

## 4d. Asistente de nueva clase: faltantes

- **El aviso del límite de plan debería decir qué clases cuentan.** El límite de Lite (2 clases activas) suma las clases de todos los años escolares y de todos los espacios personales del usuario, y quien solo ve una clase no entiende por qué no puede crear otra (backend: `SubscriptionLimitChecker`, y el aviso en el asistente).

- **Plantillas de escala con nombre curricular real.** Hoy solo existe la nacional (Decreto 1290), ya como solo niveles y con el campo de fuente listo en el backend. Falta definir qué otras plantillas se ofrecen y de qué norma salen; no se inventan datos académicos.
- **Rango de notas inicial.** El asistente arranca con 1,0 a 5,0 y aprobatoria 3,0, que era el valor de siempre. Falta decidir si sale de la configuración académica del espacio y ofrecer los rangos habituales desde ahí.

## 4e. Tablero de la clase: faltantes

- **Archivos recientes** y **Asistencia** siguen como «Próximamente» en el tablero.
- **Próxima clase** solo calcula horarios semanales; con horario rotativo hace falta el calendario del ciclo (ya existe en Asistencia).
- Las tarjetas ya no se arrastran ni cambian de tamaño: el orden es fijo. Si se echa de menos, se retoma.
- **Cargador al entrar a la clase:** antes de que cargue se ve la página en blanco con un recuadro con borde (el esqueleto del progreso). Debe usar el cargador con frases de Lenio.

## 4g. Documentos de Lenio Lab dentro del repositorio

Renombrar archivos y documentos ya está (backend `feat/renombrar-archivos`, frontend conectado en Propiedades). Falta decidir que los documentos de Lenio Lab aparezcan en el repositorio junto a las carpetas y archivos, y se puedan mover, renombrar, compartir, favoritar y mandar a la papelera. Es una revisión de la decisión anterior («no crear nodos de repositorio para los documentos»). La auditoría ya está hecha (rama `docs/auditoria-lab-en-repositorio` del backend, opción A: nodo-índice). Decisiones tomadas: los archivados se ven en una sección propia, «Archivados», como filtro; los documentos siguen los permisos de Lab (solo quien los creó o propietario/administrador los edita; compartidos, solo lectura y con opción de hacer una copia); favoritos con la identidad del repositorio; no cuentan para la cuota; nombres repetidos con «(1)». Backend: `docs/prompt-backend-documentos-lab-en-repositorio.md`. Cuando esté, el frontend muestra los documentos en el repositorio, los abre en el lienzo, agrega el filtro «Archivados», cambia los favoritos y usa los avisos nuevos.

## 4f. Avisos: migrar de sileo a Alert (frontend)

El componente `Alert` de shadcn ya está en `packages/ui` y hay un sistema de avisos abajo al centro (`notify` en `store/alert-store.ts`, `AlertViewport` en el layout). Lo usa la subida de archivos; el resto sigue en sileo. Quedan unos 125 archivos con ~500 llamadas a `sileo` (avisos flotantes). Alert es un aviso dentro de la pantalla, no flotante: antes de migrar hay que decidir dónde se muestran (dentro del modal o formulario, arriba de la página, o un contenedor fijo). Se migra por pantallas, no de golpe, y solo las de clases por ahora: al entrar a cada pantalla se hace el inventario de sus `sileo` (componentes y hooks que usa) para que no se escape ninguno. Ya migrado: Archivos de la clase (subida, carpeta creada, papelera, compartir, copiar enlace, descargar, vista previa y crear documentos) y eliminar, archivar y restaurar clase. Por migrar en clases: asistencia, evaluaciones (incluido `delete-evaluation-node-dialog`, que además debe pasar a `ConfirmDialog`), tareas, planeación, estudiantes, ajustes (generales, calificación, periodos), herramientas y compartir. Tono de los textos Tono de los textos: cercano, corto y de persona a persona («Se creó tu carpeta», «No pudimos crear tu carpeta»). Cada aviso lleva el ícono de lo que se hizo (carpeta con su color, tipo de archivo).

## 5. Volver a la IA (objetivo del producto)

Más herramientas (editar y eliminar clases, escalas y estructuras; crear tareas desde el chat), documentos en el lienzo, memoria y proactividad. Las herramientas nuevas se escriben sobre el molde.
