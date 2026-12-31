# Catálogo de funcionalidades de Lenio

Lista viva de **lo que la aplicación puede hacer**, por área y con su estado. Se actualiza al terminar cada feature (regla de la skill `lenio-flujo-de-trabajo`) y sirve para planear versiones y para saber qué puede hacer la IA.

> **Primera versión (2026-12-17).** Estados deducidos leyendo rutas, componentes y controladores, sin probar cada pantalla. Las filas marcadas **Por confirmar** necesitan que el dueño del producto las valide. Corregir una fila es más barato que dejarla mal.

## Leyenda

| Estado | Significado |
| --- | --- |
| **Hecho** | Funciona de punta a punta (pantalla y API) |
| **Parcial** | Existe, pero falta una parte (pantalla, API o un caso) |
| **Pendiente** | Planeado, sin construir |
| **Por confirmar** | Hay rastros en el código, pero no se ha verificado su estado |

**IA**: `Sí` = hay herramienta de la IA que lo hace; `Lee` = la IA solo consulta; `No` = la IA todavía no interviene.

---

## 1. Cuenta y acceso

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Entrar con correo y código de un solo uso (sin contraseñas) | Hecho | `/auth` | No |
| Entrar con Google | Hecho | `/auth` | No |
| Entrar con Microsoft, ChatGPT o Claude | Pendiente (botones marcados "Próximamente") | `/auth` | No |
| Crear la cuenta al primer ingreso | Hecho | `/auth` | No |
| Asistente de bienvenida (onboarding) | Hecho | `/onboarding` | No |
| Elegir el año escolar en el onboarding (año de inicio, calendario A o B y fechas; se puede omitir) | Hecho | Desde 2026-12-18. Un espacio nuevo ya no crea solo un año escolar: queda sin año hasta que la persona lo crea. El nombre sale del calendario: A `2026`, B `2026-2027`. | No |
| Crear año escolar con el mismo formulario del onboarding (año en que empieza, calendario A o B y fechas), con nota dinámica del nombre; el año nace siempre en planeación y se activa con su primera clase (sin cerrar nunca el activo) | Hecho | Desde 2026-12-19. «Crear año escolar» en Clases y en Años escolares | No |
| Años escolares en lista o en tarjetas a elección de la persona (se recuerda la vista) y etiqueta corta del año en el menú (`26`, `26-27`) | Hecho | Desde 2026-12-19. `/school-years` | No |
| Preferencias académicas de la persona | Por confirmar | Ajustes del espacio | No |
| Panel de cuenta y facturación | Parcial (facturación "Próximamente"; API con 3 operaciones) | Cuenta | No |

## 2. Espacio de trabajo

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Varios espacios por persona y cambio entre ellos | Hecho | Barra superior (solo la caja de color) y panel lateral. Un menú con grupos «Espacios personales», «colaborativos» e «institucionales», y «Nuevo espacio» con disponibilidad por plan | Lee |
| Tope de espacios personales según el plan (Lite 1, Go 3, Pro 7), aplicado en el servidor | Hecho | Crear espacio. Desde 2026-12-19 | No |
| Asistente para crear un espacio de trabajo: pasos por tipo, color e ícono, miembros con invitación por correo y pantalla final para entrar | Hecho | «Nuevo espacio». Desde 2026-12-19 | No |
| Color por defecto de los espacios: Salvia (ninguno queda en gris) | Hecho | Selector, barra superior y Ajustes. Desde 2026-12-19 | No |
| Correos con el diseño de Lenio (código de verificación, invitación a un espacio y archivo compartido), con logo, franja de marca e ilustraciones | Hecho | Desde 2026-12-19. Plantillas en `docs/correos/` (copiadas al backend), imágenes en `public/email/` | No |
| Datos del espacio, miembros e inicio | Hecho | `/settings` → Espacio | No |
| Documentos del espacio (formatos institucionales) | Por confirmar | Ajustes → Espacio | No |
| Ajustes de IA y agentes | Parcial | `/settings/ai` | No |
| Privacidad y consentimiento de IA | Parcial (textos legales al final, con abogados) | `/settings/privacy` | No |
| Exportar, ver actividad, archivar o eliminar el espacio | Por confirmar | `/settings/irreversible` | No |
| Notificaciones e integraciones | Pendiente ("Próximamente") | `/settings/soon` | No |
| Papelera general: años escolares vacíos, clases, tareas y archivos eliminados, con restaurar y purga a los 30 días | Hecho | Ajustes → Papelera (solo propietario y administradores) y `/trash`. Desde 2026-12-19 | No |
| Clases archivadas visibles en la lista de Clases y en el detalle del año, con selector de estado (todas, activas, archivadas) | Hecho | Clases y Años escolares. Desde 2026-12-19 | No |
| Equipos | Parcial (API con 9 operaciones; la pantalla `/teams` es mínima) | `/teams`, `/academic/teams` | No |

## 3. Estructura académica de la institución

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Datos de la institución | Hecho | `/academic/institution` | Lee |
| Años académicos y su temporalidad | Hecho | `/academic/academic-years`, `/academic/temporality` | Lee |
| Año lectivo con su nombre completo (`2026-2027`) en las pantallas del colegio; cursos, estudiantes y matrículas se buscan por el año exacto | Hecho | Desde 2026-12-28. `/academic/*`. El espacio personal conserva «año escolar» | No |
| Niveles y grados elegidos por el colegio (Preescolar, Primaria, Secundaria, Media): el espacio nace sin grados y cada nivel se carga aparte | Hecho | Desde 2026-12-28. `/academic/grades` | No |
| Asistente «Estructura académica»: año lectivo y periodos, grados, plan de estudios por niveles (con las asignaturas usuales de cada grado en Colombia), cursos y escala (la misma pantalla de las clases); se crea todo junto al confirmar | Hecho | Desde 2026-12-28. `/academic/structure`, ofrecido en el inicio y en Académico mientras el colegio no tenga cursos. El borrador queda en el navegador | No |
| Clases del colegio creadas desde la estructura: una por cada asignatura de cada curso, con los periodos y la escala del colegio, «Sin docente» hasta asignarlas. Si después agregan un curso o una asignatura, ofrecemos crear solo las que faltan | Hecho | Desde 2026-12-28. Resumen del asistente, `/academic/workload` y «Clases» | No |
| Asignación académica: elegir las clases de cada docente por asignatura y curso, con cuántas clases y horas a la semana tiene, y cuáles siguen sin docente. El docente ve la clase mientras la tenga asignada | Hecho | Desde 2026-12-28; horas desde 2026-12-29, si la asignatura las tiene en el plan de estudios. `/academic/workload` | No |
| Invitar docentes al colegio pegando uno o varios correos (hasta 100). Avisamos cuáles son personales y cuántos cupos quedan. La invitación dura 7 días y se puede reenviar o cancelar | Hecho | Desde 2026-12-29. Un colegio en prueba tiene 50 cupos. `/academic/workload`, `/academic/members` y `/academic/seats` | No |
| Asignar clases y cursos a quien aún no acepta la invitación: los encuentra listos al aceptar. Si se cancela la invitación, quedan libres | Hecho | Desde 2026-12-29. `/academic/workload` | No |
| Directores de curso: elegir el de cada curso desde una sola lista | Hecho | Desde 2026-12-29. `/academic/workload`, «Directores de curso» | No |
| El año lectivo del colegio queda «en planeación» hasta que el colegio lo inicia; lo avisamos en la barra superior y en Académico | Hecho | Desde 2026-12-28. Solo colegios: en el espacio personal se sigue activando con la primera clase. Falta avisar qué requisitos quedan para iniciarlo | No |
| Qué falta para iniciar el año lectivo: periodos, escala, cursos, clases, docentes, directores, horario y estudiantes, con enlace a cada pendiente | Hecho | Desde 2026-12-30. Pantalla del año en `/academic/academic-years`; el menú de Académico señala lo pendiente. Solo dueño y administradores | No |
| Panel de cada área: descripción, jefe, cómo evalúa y asignaturas del año | Hecho | `/academic/areas` (desde 2026-12-29) | No |
| Áreas, asignaturas y cursos | Hecho | `/academic/areas`, `/subjects`, `/courses` | Lee |
| Cómo evalúa cada área: ejes, porcentajes e instrumentos que reciben sus clases, y jefe de área que los decide | Hecho | Desde 2026-12-28. En el panel de cada área de `/academic/areas`, con el mismo asistente de las clases. En la planilla, lo que decidió el área no se edita, salvo que el área lo permita | No |
| Copiar un año lectivo al siguiente, sin estudiantes, notas ni docentes | Hecho | Desde 2026-12-28. Menú de cada año en `/academic/academic-years`. Solo colegios | No |
| Grupos de curso | Hecho | `/academic/courses/[id]` | Lee |
| Cargar estudiantes desde Excel: plantilla con una hoja por curso, revisión con hoja y fila de cada error, y creación de todos o ninguno | Hecho | Desde 2026-12-28. `/academic/students`. El servidor lee el archivo; el navegador ya no | No |
| Estudiantes (alta, edición, foto) | Hecho | `/academic/students` | No |
| Matrículas | Por confirmar (pantalla mínima) | `/academic/enrollments` | No |
| Escala de valoración institucional | Hecho | `/academic/grading-scale` | Sí (`create_grading_template`) |
| Plantillas de evaluación (nacional y propias; pueden definir solo niveles, sin rango fijo, y se guardan desde el asistente de nueva clase) | Hecho | Ajustes de clase y escala | Sí |
| Calificaciones por curso | Por confirmar (pantalla mínima) | `/academic/grades` | No |
| Jornada del colegio: días, hora de entrada, duración de cada clase y descansos; una para todos o distinta por nivel | Hecho | Desde 2026-12-29. Pasa al año siguiente al copiarlo. `/academic/schedule`, «Jornada» | No |
| Horas semanales por asignatura y grado en una sola tabla; avisa si no caben en la jornada | Hecho | Desde 2026-12-29. `/academic/schedule`, «Horas por asignatura» | No |
| Horario del colegio: propone el de todos los cursos sin cruces de curso, docente ni salón, explica lo que no cupo y se guarda al confirmarlo | Hecho | Desde 2026-12-29. Usa la jornada de cada nivel y cuenta a los docentes con invitación pendiente. `/academic/schedule`, «Horario», por curso o por docente | No |
| Ajustar el horario a mano: mover, cambiar entre sí, quitar o ubicar horas de un curso, con aviso si el docente o el salón está ocupado | Hecho | Desde 2026-12-30. `/academic/schedule`, «Horario», «Por curso». Se guarda al confirmarlo | No |
| Mi horario: la semana de cada docente con sus cursos y salones | Hecho | Desde 2026-12-30. `/my-schedule`, solo en espacios de colegio | No |
| Cupos | Por confirmar | `/academic/seats` | No |
| Miembros de la institución y sus cargos: rectoría, coordinación, secretaría y orientación | Hecho | Desde 2026-12-31. `/academic/members`. Cada cargo abre solo lo que le corresponde; una persona puede tener varios | No |
| Calendario académico por plantilla | Hecho | API `AcademicCalendarTemplates` | Lee |
| Currículo y búsqueda de coincidencias | Hecho | API `Curriculum` | Sí (`get_curriculum`, `find_curriculum_match`) |

## 4. Clases (lo que el docente usa a diario)

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Lista de clases, crear, editar, archivar, restaurar y eliminar | Hecho | `/classes` | Sí (`create_class`, `list_my_classes`, `get_class_details`) |
| Asistente de nueva clase en seis pasos (datos curriculares, datos de la clase, periodos con plantillas y fechas calculadas, escala por niveles de desempeño con ajuste por nivel, estilo al azar con vista previa, y revisión en una tarjeta) | Hecho | `/classes` (modal) | Sí (`create_class`) |
| Tablero de la clase: tarjeta «Configura tu clase» con progreso en ocho pasos (desaparece al completarlos) (periodos, escala, estudiantes, planilla, horario, descriptores, recursos, primera tarea) que se calcula con los datos existentes y enlaza a cada pendiente; y, cuando todo está configurado, tarjetas de datos de la clase, próxima clase (horario semanal), estudiantes, tareas por vencer y periodos con valoración | Hecho (Archivos recientes y Asistencia siguen «Próximamente») | `/classes/[id]` | No |
| Estudiantes de la clase: agregar, importar en lote, foto, filtros, retirar, reincorporar, eliminar (también a retirados y trasladados, borrando lo suyo en esa clase) y traslado entre clases con historial | Hecho | Pestaña Estudiantes | No |
| Historial de notas: quién cambió cada nota, cuándo y qué valor tenía, con filtro por estudiante | Hecho | Desde 2026-12-31, solo en un colegio. Valoraciones, menú «…» | No |
| Recuperación de un periodo: nota y fecha para quien perdió, definitiva con marca «R» y su explicación, corregir o quitar; el colegio elige con qué nota queda | Hecho | Desde 2026-12-31, solo en un colegio. Se ofrece cuando ya no faltan notas o el periodo está cerrado. Valoraciones, columna Definitiva; la regla, en Académico, «Escala de valoración» | No |
| Reabrir un periodo cerrado: el docente lo pide con motivo; rectoría o coordinación lo reabre o dice que no, también con motivo | Hecho | Desde 2026-12-31, solo en un colegio. Se pide en Valoraciones, menú «…»; se responde en `/classes`. Queda en «Historial de notas», pestaña «Periodos». Sin notificación ni correo | No |
| Corregir notas de una clase de otro docente, con motivo obligatorio en el historial | Hecho | Desde 2026-12-31, solo en un colegio, para rectoría, coordinación y administración. Valoraciones, «Corregir notas» | No |
| Aviso al salir, cerrar o cambiar de periodo con notas sin guardar | Parcial | Desde 2026-12-31. No cubre el botón «atrás» del navegador | No |
| Definitiva parcial: con notas pendientes, la planilla promedia lo ya calificado y dice qué porcentaje del periodo lleva | Hecho | Desde 2026-12-31, igual que el servidor. Valoraciones, columna Definitiva | No |
| Consultar clases de otros docentes: estudiantes, valoraciones y asistencia, sin cambiar nada | Hecho | Desde 2026-12-31. Rectoría, coordinación y orientación ven todas; el director de curso, las de su curso. `/classes`, pestaña «Para consultar» | No |
| Asistencia: registro por semana, resumen, configuración, lista completa por periodos y días sin clase con excepciones | Hecho | Pestaña Asistencia | No |
| Evaluaciones: planilla de notas, estructura por ejes, instrumentos y actividades; asistente para crearla (con ejes iguales o distintos), editar colores, nombres y porcentajes, y copiar entre ejes | Hecho (desde 2026-12-22) | Pestaña Evaluaciones | No |
| Guardar una estructura como plantilla y usar una guardada en otro periodo | Hecho | Pestaña Evaluaciones | No |
| Eliminar la estructura de un periodo, descargando antes las notas si las tiene | Hecho (desde 2026-12-22) | Pestaña Evaluaciones | No |
| Borrar notas | Hecho | Pestaña Evaluaciones | No |
| Tareas: crear, programar, publicar, cerrar, reabrir, archivar, papelera | Hecho | Pestaña Tareas | No |
| Tareas: entregas, calificar, prórrogas, adjuntos | Hecho | Pestaña Tareas | No |
| Tareas: editar (con quién y cuándo), copias conectadas entre clases y adjuntar desde el repositorio | Hecho (desde 2026-12-22) | Pestaña Tareas | No |
| Anuncios de la clase | Hecho | Pestaña Anuncios | No |
| Planeación de clase: elegir un formato propio y una planeación por periodo en una hoja que se guarda sola (abre la del periodo en curso; las demás con «Comenzar»), imprimir, vaciar y eliminar. Periodos cerrados en solo lectura | Hecho (desde 2026-12-22; tabla e impresión por mejorar) | Pestaña Planeación | No |
| Documentos de Lenio Lab en el repositorio (se crean en la carpeta abierta, se abren en el lienzo, se mueven, comparten, favoritean y van a la papelera como un archivo; filtro «Archivados») | Hecho | Repositorio, Lenio Lab | Lee (`search_repository`) |
| Archivos de la clase (con botón «Subir» junto al «+» y un menú con flecha tras la carpeta actual en la ruta, para crear ahí; modal de subir con espacio restante del plan; al confirmar se cierra y el avance va en un aviso abajo al centro, con reintento) | Hecho | Pestaña Archivos | Lee (`search_repository`) |
| Grupos al azar, elegir estudiante, ruleta | Hecho | Pestaña Herramientas | No |
| Ajustes: datos generales | Hecho | Ajustes de clase | No |
| Ajustes: escala de valoración y evaluación | Hecho | Ajustes de clase | Sí (plantillas) |
| Ajustes: periodos (nombre, peso, fechas, agregar y quitar con confirmación) | Hecho | Ajustes de clase | No |
| Ajustes: asistencia | Hecho | Ajustes de clase | No |
| Ajustes: eliminar la clase | Hecho | Ajustes de clase | No |
| Horario de clase con ciclo rotativo y excepciones | Hecho (el ciclo no sigue la fecha de inicio del periodo; ver pendientes) | API `ClassesController` | No |

## 5. Agenda y calendario

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Ver la agenda y el calendario del espacio | Hecho | `/agenda`, `/calendar` | Sí (`get_agenda`, `find_calendar_events`) |
| Crear eventos con categorías | Hecho | Agenda | Sí (`create_calendar_event`) |
| Editar eventos | Hecho | Detalle del evento | Sí (`update_calendar_event`) |
| Eliminar eventos | Hecho | Detalle del evento | Sí (`delete_calendar_event`) |
| Bloqueo de eventos terminados hace más de 24 h | Hecho | Agenda y API | Sí |
| Festivos automáticos por país | Hecho | Calendario | Lee |

## 6. Repositorio de archivos

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Carpetas y archivos: subir, mover, renombrar | Hecho | `/repository` | Lee (`search_repository`) |
| Compartir con un enlace | Hecho | `/repository/shared/[token]` | No |
| Papelera con purga automática | Hecho | `/repository/trash` | No |
| Galería como carpeta fija | Hecho | `/repository` | No |

## 7. Lenio Lab (documentos y plantillas)

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Plantillas de documentos del espacio | Hecho | `/lab` | No |
| Constructor de plantillas | Hecho | `/lab/[id]/builder` | No |
| Boletín del colegio: plantilla lista, bloque «Notas del periodo» configurable, datos que se llenan solos y vista previa con un estudiante de ejemplo (solo para quien organiza lo académico) | Hecho | `/lab` | No |
| Boletines de un curso con las notas reales: qué clases faltan por cerrar, borradores marcados e impresión de todo el curso (solo para quien organiza lo académico) | Hecho | `/academic/report-cards` | No |
| Boletines oficiales: quedan guardados como se entregaron, con quién y cuándo, y una versión nueva para quien tenga una corrección | Hecho | `/academic/report-cards` | No |
| Cierre de año: definitivas de cada curso por área, qué falta por cerrar y quién perdió qué | Hecho | `/academic/year-closing` | No |
| Recuperación final en la sábana anual, con la definitiva original guardada | Hecho | `/classes/[id]/evaluations` | No |
| Promoción de estudiantes al siguiente grado | Pendiente | | No |
| Secciones de biblioteca | Por confirmar | API `LibrarySections` | No |

## 7.1 Lenio Quality (espacios institucionales)

| Capacidad | Estado | Dónde | IA |
|---|---|---|---|
| Asistente para activar Quality y armar los procesos (sugeridos o desde cero) | Hecho | `/quality` | No |
| Mapa de procesos: crear, editar, retirar y restaurar | Hecho | `/quality` | No |
| Ficha de cada proceso y subproceso: objetivo, alcance, entradas, actividades, salidas, recursos y requisitos | Hecho | `/quality` | No |
| Entradas y salidas conectadas entre procesos, sin escribirlas dos veces | Hecho | `/quality` | No |
| Cada nivel muestra los documentos de los niveles que contiene, con su origen | Hecho | `/quality` | No |
| Buscador de Quality: documentos y procesos por nombre o código, con filtros por proceso, tipo y estado | Hecho | `/quality` | No |
| Lista completa de los documentos de Quality | Hecho | `/quality` | No |
| Registros de cada proceso por año, con los de sus subprocesos | Hecho | `/quality` | No |
| Subir un registro con su fecha, tipo, periodo y quién lo ve | Hecho | `/quality` | No |
| Llenar un formato de Lenio Lab y guardarlo como registro | Hecho | `/quality/forms/[formId]` | No |
| Formatos sin terminar: se guardan solos y solo los ve quien los empezó | Hecho | `/quality` | No |
| Ver e imprimir un registro llenado en Lenio | Hecho | `/quality/records/[recordId]` | No |
| De cada registro, su documento y versión; de cada documento, sus registros | Hecho | `/quality` y `/quality/documents/[nodeId]` | No |
| Registros reservados y con datos de estudiantes | Hecho | `/quality` | No |
| Anular un registro con motivo, sin borrarlo | Hecho | `/quality` | No |
| Autorizar a otras personas a subir registros | Hecho | `/quality` | No |
| Año escolar o calendario de los registros, una vez para todo el colegio o en cada proceso | Hecho | `/quality/settings` | No |
| Registros en el buscador de Quality | Hecho | `/quality` | No |
| Los miembros ven los procesos que tienen un documento vigente para ellos | Hecho | `/quality` | No |
| Historial de cambios de Quality | Hecho | `/quality/history` | No |
| Administradores de calidad | Hecho | `/quality/people` | No |
| Pausar y reactivar Quality | Hecho | `/quality/settings` | No |
| Documentos del repositorio en un proceso principal y otros relacionados, sin copias | Hecho | `/quality` y `/repository` | No |
| Carpetas del repositorio por macroproceso, proceso y subproceso, creadas solas | Hecho | `/repository` | No |
| Subir documentos desde Quality a la carpeta de su proceso | Hecho | `/quality` | No |
| Página de cada documento: actualizar, abrir, cambiar de proceso, retirar y ver sus versiones | Hecho | `/quality/documents/[nodeId]` | No |
| Actualizar según el tamaño del cambio, aprobar o devolver con motivo | Hecho | `/quality/documents/[nodeId]` | No |
| Regla de versiones del colegio y qué cambios necesitan aprobación | Hecho | `/quality/settings` | No |
| Pendientes: por aprobar, por corregir y por volver a revisar | Hecho | `/quality/pending` | No |
| Versiones obsoletas conservadas; retirar, restaurar o quitar de Quality | Hecho | `/quality/documents/[nodeId]` | No |
| Responsable y próxima revisión de cada documento | Hecho | `/quality/documents/[nodeId]` | No |
| El responsable pide la aprobación de sus documentos sin administrar la calidad | Hecho | `/quality/documents/[nodeId]` | No |
| Aprobador por proceso y soporte de la aprobación | Hecho | `/quality` y `/quality/documents/[nodeId]` | No |
| Revisión de calidad antes de aprobar (opcional) | Hecho | `/quality/settings` | No |
| Avisos por correo de aprobaciones y revisiones | Hecho | — | No |
| Documentos externos: registrarlos y confirmar que el colegio los adopta | Hecho | `/quality` y `/quality/external/[documentId]` | No |
| Revisar si un externo sigue vigente, si salió otra edición o si ya no aplica | Hecho | `/quality/external/[documentId]` | No |

## 8. Comunicación y organización

| Capacidad | Estado | Dónde | IA |
| --- | --- | --- | --- |
| Favoritos | Hecho | Barra lateral | No |
| Bandeja de entrada y mensajes | Pendiente (pantalla mínima) | `/inbox`, `/mensajes` | No |
| Anuncios a la comunidad | Pendiente | — | No |

## 9. IA de Lenio

Herramientas que la IA puede usar hoy (backend, `Features/AI/Tools`):

| Herramienta | Qué hace | Escribe datos |
| --- | --- | --- |
| `get_workspace_info` | Datos del espacio | No |
| `list_my_classes`, `get_class_details` | Consulta clases | No |
| `get_agenda`, `find_calendar_events` | Consulta la agenda | No |
| `get_curriculum`, `find_curriculum_match` | Consulta currículo | No |
| `search_repository` | Busca archivos | No |
| `ask_user` | Hace una pregunta o cuestionario al docente | No |
| `create_class` | Crea una clase (con confirmación) | Sí |
| `create_grading_template` | Crea una plantilla de evaluación (con confirmación) | Sí |
| `create_calendar_event`, `update_calendar_event`, `delete_calendar_event` | Gestiona eventos (con confirmación) | Sí |

| Capacidad | Estado | Dónde |
| --- | --- | --- |
| Chat con respuesta en vivo y conversaciones guardadas | Hecho | Panel de IA |
| Acciones propuestas que el docente confirma | Hecho | Panel de IA |
| Contexto de usuario, conocimiento y guía de ajustes | Parcial | Ajustes de IA |
| IA sobre notas, tareas, asistencia, periodos y planeación | Pendiente | — |
| IA proactiva y con memoria (objetivo rector) | Pendiente | — |

## 10. Plataforma y operación

| Capacidad | Estado | Notas |
| --- | --- | --- |
| Web en Vercel (`app.uselenio.com`) y API en servidor propio (`api.uselenio.com`) | Hecho | Desde 2026-12-17 |
| Copias diarias de la base de datos a R2, probadas | Hecho | 08:00 UTC |
| Correo transaccional (Resend) | Hecho | |
| Aislamiento entre espacios probado (un id de otro espacio = id inexistente) | Hecho | Desde 2026-12-17: 277 pruebas, 17 fallos corregidos, en producción. Todo endpoint nuevo con id se registra en `RouteIsolationCatalog` (backend) o las pruebas fallan |
| Aceptar invitaciones por correo (con o sin cuenta previa) | Hecho | Desde 2026-12-18. El enlace del correo abre un modal; sin cuenta, el código que llega al correo de la invitación crea la cuenta y sigue al onboarding sin pasar por el login; con otro correo en sesión, ofrece asociarlo. El enlace usa `Frontend__BaseUrl` del backend. Probado de punta a punta en producción |
| Pantalla de carga al entrar a un espacio y frases de Lenio en todos los cargadores (por área, con la apertura según la hora del día) | Hecho | Desde 2026-12-18. Solo frontend |
| Espacio suspendido o archivado: solo lectura del espacio y reactivación por el dueño | Hecho | Desde 2026-12-18. Pantalla de espacio inactivo: el dueño puede reactivarlo y los demás miembros van a otro espacio |
| Filtros globales de base de datos por espacio (segunda barrera) | Pendiente | Evaluado y aplazado; informe en `backend/docs/RESUMEN_SISTEMA_Y_ENDPOINTS.md` |
| Rotación de credenciales y límite de intentos de acceso | Pendiente | Plan de fases, Fase 1, ítems 1 y 3 |
| Cobro real y planes | Pendiente | `docs/planes-lenio.md` |
| Boletines | Hecho | Falta enviarlos a las familias |

---

## Cómo se mantiene

1. Al cerrar una feature, se edita la fila correspondiente (o se agrega una) en la misma rama.
2. Si cambia lo que la IA puede hacer, se actualiza la sección 9.
3. Los estados **Por confirmar** se resuelven cuando alguien prueba la pantalla; no se promueven a **Hecho** por suposición.
