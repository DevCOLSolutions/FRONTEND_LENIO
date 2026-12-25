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

## 3e. Excluir las páginas locales de prueba al publicar (frontend)

`.vercelignore` solo descarta `apps/web/app/zz-*`. Las carpetas `zz-*` más adentro (como `w/[nanoId]/zz-abrir-asistente`) se suben con `vercel --prod`. Falta que la regla excluya `zz-*` en cualquier nivel.

## 3f. Estudiantes: datos que se rellenan solos (frontend)

En un espacio institucional, si al estudiante le faltan género o tipo de sangre, «Editar» los muestra como «M» y «O+» y así se guardan. Deben quedar vacíos hasta que alguien los elija.

## 3g. Planeación: ayuda de Lenio IA

Que Lenio proponga un borrador de la planeación del periodo según la asignatura y el grado. Acordado para más adelante (2026-12-22).

## 3h. Lenio Lab: tabla e impresión (al retocar el Lab)

- **Escribir en las tablas es incómodo.** Solo se escribe sobre la línea de texto de la celda. Un clic en cualquier parte de la celda debe dejar escribir.
- **«Imprimir» de la planeación sale mal.** Revisar cómo se ve la hoja horizontal en papel.

## 3i. Lenio Lab: categorías de los documentos (al retocar el Lab)

- **Más categorías y etiquetas.** Hoy hay Formato, Guía, Taller y Tarea, y se cambian en el constructor. Falta «Evaluación» y etiquetas libres para clasificar.
- **El aviso de «Documento en uso» según lo vinculado.** Hoy solo las planeaciones impiden eliminar. Cuando otras cosas usen documentos, el servidor debe decir qué y cuántas, y el modal mostrarlo («lo usan 2 planeaciones», «lo usa 1 evaluación»).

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

## 4f. Avisos: migrar de sileo a Alert (frontend)

El componente `Alert` de shadcn ya está en `packages/ui` y hay un sistema de avisos abajo al centro (`notify` en `store/alert-store.ts`, `AlertViewport` en el layout). Lo usa la subida de archivos; el resto sigue en sileo. Quedan unos 125 archivos con ~500 llamadas a `sileo` (avisos flotantes). Alert es un aviso dentro de la pantalla, no flotante: antes de migrar hay que decidir dónde se muestran (dentro del modal o formulario, arriba de la página, o un contenedor fijo). Se migra por pantallas, no de golpe, y solo las de clases por ahora: al entrar a cada pantalla se hace el inventario de sus `sileo` (componentes y hooks que usa) para que no se escape ninguno. Ya migrado: Archivos de la clase (subida, carpeta creada, papelera, compartir, copiar enlace, descargar, vista previa y crear documentos) eliminar, archivar y restaurar clase, Estudiantes, Tareas y Valoraciones. Por migrar en clases: Lenio Lab (inicio y lienzo: duplicar, restaurar, archivar y eliminar), asistencia, planeación, ajustes (generales, calificación, periodos), herramientas y compartir. Tono de los textos: cercano, corto y de persona a persona («Se creó tu carpeta», «No pudimos crear tu carpeta»). Cada aviso lleva el ícono de lo que se hizo (carpeta con su color, tipo de archivo).

## 4g. Tareas: faltantes (backend)

- **Subir o borrar un adjunto no marca la tarea como «Editada»**, tampoco en las copias. La especificación se contradecía en este punto y hoy solo la marca el `PUT` de la tarea (o de sus destinatarios). Falta decidir si un cambio de adjuntos también debe contar.
- **Cualquier miembro del espacio puede editar tareas de clases que no administra.** Ya era así; solo «Esta y sus copias» exige administrar la clase. Falta exigirlo (profesor de la clase, propietario o administrador) también al editar la tarea y sus adjuntos.

## 4h. Valoraciones: descriptores de desempeño

Son parte de la configuración de cada periodo, no algo de consulta diaria. **Hay que moverlos a la configuración de periodos** cuando se trabaje esa pantalla. Mientras tanto quedan en el menú «…» de Valoraciones para que se puedan escribir.

La **recomendación** de cada nivel se guarda, pero todavía no se muestra en ninguna parte. Usarla cuando se hagan los boletines.

## 5. Volver a la IA (objetivo del producto)

Más herramientas (editar y eliminar clases, escalas y estructuras; crear tareas desde el chat), documentos en el lienzo, memoria y proactividad. Las herramientas nuevas se escriben sobre el molde.


## Protección de borrados irreversibles

Hoy, eliminar ejes, instrumentos, actividades o la estructura de un periodo no se puede deshacer: basta con que alguien tenga la sesión abierta. Propuesta: que lo eliminado quede recuperable durante 30 días (papelera en el servidor, requiere migración). Se descartó pedir un código por correo en cada borrado porque estorba a quien solo está probando.

## 6. Cuenta protegida: diseño de la interfaz (frontend)

**Estado (24 de diciembre de 2026).** Activar, usar y cambiar de celular la app autenticadora funciona y se probó con Oracle Mobile Authenticator. La interfaz actual es la mínima para conectarlo con el servidor. Rama `feat/cuenta-protegida`; sin publicar.

**Qué falta en la interfaz:**
- **Rediseñar** las pantallas de la app autenticadora en «Seguridad y acceso» (activar, QR, códigos de recuperación, cambiar de celular, desactivar) y el segundo paso al ingresar.
- **Rediseñar el aviso «Protejamos tu cuenta»** (entrar a un colegio, crearlo y aceptar una invitación).
- **Decir en algún lugar visible si la cuenta está protegida o no.** El dato ya llega en `GET /auth/security` (`twoFactor.methods` incluye `totp`).

**Cómo trabajarlo.** El backend y la conexión sencilla se hacen junto con la etapa del servidor; el diseño de la interfaz se hace después, aparte.

## 7. «Visible para todos»: diseño de la interfaz

El repositorio ya permite que propietario y administrador muestren un elemento a todo el espacio (menú «Compartir»). Es la conexión mínima.

**Qué falta:** marcar en listas y tarjetas cuáles son visibles para todos (el dato llega en `isVisibleToAll`) y ofrecerlo también para los formatos desde Lenio Lab.

## Compartir en el repositorio

Por ahora se comparte **solo por correo** (así las personas se registran).

- Mostrar quién tiene acceso a un archivo o carpeta y permitir quitarlo (el servidor ya lo permite).
- Notificaciones dentro de la app cuando alguien con cuenta recibe algo (hoy solo llega el correo).
- Volver a ofrecer el enlace solo con reglas claras: miembros del espacio o quien ya tiene acceso.

## Generar una actividad con IA

Al crear una tarea ya se puede escribir un tema y recibir una propuesta que llena el título y las instrucciones. Es la conexión mínima.

- Mostrar la propuesta por partes (objetivo, instrucciones, materiales y criterios) antes de pasarla al formulario; el servidor ya las envía separadas.
- Permitir cancelar mientras la IA responde.
- Ocultar o explicar el campo cuando la persona o el colegio no tienen activa la IA.
