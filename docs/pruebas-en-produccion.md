# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Tareas de la clase

*Estado: en la rama `feat/tareas-clase`, sin publicar.*

- [ ] El filtro dice «Borradores».
- [ ] Propietario y administradores ya no ven «Papelera» en el filtro (restauran desde la papelera general); los demás sí.
- [ ] El «+» ofrece «Tarea en blanco» y «Copiar de otra clase»; al copiar, el asistente abre con título, instrucciones, forma de entrega, fecha de entrega, color y archivos (que se pueden descargar después).
- [ ] «Editar» aparece en borradores, programadas y publicadas; al guardar, la tarjeta dice «Editada el … por …». Editar no borra la fecha, la nota máxima ni el vínculo a la planilla.
- [ ] Editar una tarea con copias pregunta «Solo esta / Esta y sus copias»; a las copias llega solo lo cambiado.
- [ ] «De tu repositorio» deja navegar carpetas, marcar solo archivos y adjuntarlos; el adjunto sigue aunque se borre el original.
- [ ] Las fechas de la tarea (entrega, ampliación y publicación) usan el calendario y la lista de horas de Lenio; «Programar publicación» abre un modal.
- [ ] La tarjeta de tarea muestra la forma de entrega en color, la barra «Entregas» (no en borradores, programadas, «Sin entrega» ni «En el cuaderno»), «Asignada a» con las iniciales y «+N», y el estado.
- [ ] Los avisos de Tareas salen abajo al centro, con su ícono.
- [ ] El resumen del último paso muestra el nombre de cada archivo.
- [ ] «Copiar a otras clases» crea la tarea también en las elegidas, con sus adjuntos y sin vincularla a la planilla; no aparece si es para estudiantes concretos.
- [ ] En «Nueva tarea», al adjuntar un archivo queda de primero y debajo solo «Agregar más archivos»; se puede seguir arrastrando.

### Planeación de la clase: elegir formato

*Estado: probada en local y cerrada el 2026-12-22; rama `feat/planeaciones-clase` (solo frontend), falta publicar y revisar en producción.*

- [ ] Sin formatos: ilustración de Lenio y «Crear mi formato».
- [ ] Crear un formato en Lenio Lab, guardar y volver: aparece en la clase para elegirlo, aunque no se haya publicado.
- [ ] Al elegir un formato sin publicar, se publica solo, sale el aviso y se puede crear una planeación.
- [ ] «Cambiar» abre la lista con el formato actual marcado.
- [ ] La pestaña abre la hoja del periodo en curso, sin crear nada hasta escribir. Los demás periodos muestran «Comenzar», que crea su planeación.
- [ ] Si ningún periodo está en curso (año en planeación), salen todos los periodos con «Comenzar», y «Abrir» en los ya comenzados.
- [ ] Escribir guarda solo («Guardando…», «Guardado»); al cambiar de periodo y volver, o recargar, sigue ahí, y los periodos no se mezclan.
- [ ] Un periodo cerrado queda en solo lectura; si no tenía planeación dice «Cerrado sin planeación».
- [ ] Un periodo sin comenzar muestra el estado vacío de Lenio (borde a trazos) con «Comenzar».
- [ ] Arriba se ve «Guardado a las…» con la hora (o la fecha, si no fue hoy).
- [ ] Menú «…»: «Vaciar hoja» deja la planeación en blanco y «Eliminar planeación» la quita; con contenido piden escribir el nombre del periodo.
- [ ] Eliminar en Lenio Lab un formato con planeaciones abre «Documento en uso»: explica qué hacer y ofrece «Archivar»; no archiva sin preguntar.
- [ ] En las tablas de la hoja el texto largo baja de línea dentro de su celda.
- [ ] Una clase sin periodos lleva a definirlos.

### Ajustes de interfaz: hero, barra de IA y sidebar

*Estado: en la rama `feat/ajustes-ui-hero-y-sidebar` (solo frontend), sin publicar.*

- [ ] En el panel lateral, «Años escolares» aparece abierto al entrar.
- [ ] La barra de IA aparece abierta al entrar a una página que no sea el hero. Si la cierras, se queda cerrada al cambiar de página y al recargar, hasta que la abras.
- [ ] Al cargar una página con la barra cerrada, no se ve cerrándose.
- [ ] El saludo del hero no deja un hueco cuando ocupa un solo renglón, y no salta al aparecer.
- [ ] Al pulsar «Nueva conversación» en el hero, la portada vuelve deslizándose suave, sin cambiar de golpe.

## Ya probado en producción

- Estudiantes de la clase (agregar uno a uno o pegando la lista, datos del colegio solo en espacios institucionales, filtros, columna de correo, color por estudiante, retirar, reincorporar, eliminar solo sin historial, traslado entre clases del mismo grado y asignatura con definitivas traídas, e historial con fecha, hora, quién y motivo). Publicado el 2026-12-22 con el backend (PR #30 y #56); el usuario confirmó que funciona en producción.
- Archivos de la clase (cargador al entrar, botón «Subir», menú de la carpeta, modal de subir con espacio del plan, avisos nuevos abajo al centro, diálogos de eliminar estándar con confirmación escrita, editar carpetas, nombres de carpeta repetidos y renombrar archivos) y documentos de Lenio Lab dentro del repositorio (crear en la carpeta abierta, abrir en el lienzo, filtro «Archivados», favoritos y aviso del tope del plan). Publicado el 2026-12-22 con el backend (PR #28 y #53); el usuario confirmó que funciona en producción.
- Tablero de la clase con progreso de configuración (tarjeta «Configura tu clase» con ocho pasos que enlazan a cada pendiente, calculada con una sola consulta `setup-progress` que se actualiza sola, y que desaparece al completarlos) y siete tarjetas con imagen cuando la clase está configurada (datos de la clase con periodo actual y área completa, próxima clase, estudiantes, tareas por vencer, periodos con la escala en los decimales de la clase). Planilla, horario y descriptores cuentan con un solo periodo. Probado el 2026-12-20 en producción, backend y frontend. Queda un detalle visual: el recuadro en blanco antes de entrar a la clase (falta el cargador de Lenio).
- Asistente de nueva clase en seis pasos (datos curriculares, datos de la clase con horario y selector de hora de la app, periodos de plantilla con fechas calculadas y aviso de aproximadas, escala de valoración por niveles con rango propio, desplegable «Configurar a mano», escalas guardadas del espacio y «Guardar como plantilla» con resumen de lo que se guarda, estilo con vista previa, revisión en una tarjeta y pantalla de éxito mínima). Las escalas pueden definir solo niveles, sin rango numérico: la nacional (Decreto 1290) se muestra así en Configuración y el rango lo escribe cada clase. Se pueden crear dos clases del mismo grado y grupo con distinta asignatura. Probado el 2026-12-19 en producción.
- Años escolares (formulario «Crear año escolar» con fechas sugeridas por calendario A o B; el año nace siempre en planeación, también desde el onboarding, y se activa solo con su primera clase, sin cerrar nunca el año activo; no se puede iniciar un año sin clases ni habiendo otro activo; vistas de lista y de tarjetas con cuadrito corto del año y estados con colores propios; un año con clases se puede cerrar sin exigir periodos). Probado el 2026-12-19 en producción, con el backend nuevo.
- Nuevo diseño de los correos (código de verificación, invitación a un espacio personal e institucional con tipo y rol en español, y archivo compartido), con logo, franja de marca e ilustraciones. Probado el 2026-12-19 en producción.
- Tope de espacios personales según el plan (el servidor usa el tope del plan —Lite 1, Go 3, Pro 7— en lugar de un solo espacio para todos, con el aviso «Has alcanzado el límite de espacios personales de tu plan»). Probado el 2026-12-19 en producción.
- Asistente para crear un espacio de trabajo (barra lateral de pasos: personal en 4 y institucional en 5; color e ícono que se guardan al crear, paso de agregar miembros con invitaciones por correo —llegaron en ambos tipos— y pantalla final con «Entrar a mi espacio de trabajo»), selector con el grupo «Espacios personales» y color Salvia para los espacios que antes se veían grises. Probado el 2026-12-19 en producción.
- Papelera general del espacio (Ajustes → Papelera: años escolares, clases, tareas y archivos, con ícono y color propios, días restantes, restaurar y eliminar para siempre), eliminar un año sin clases —también el activo—, clases archivadas visibles con selector de estado, la papelera que se actualiza al abrirse y el botón «Papelera» del avatar que lleva a la papelera general. Probados el 2026-12-19 en producción.
- Selector de espacios de trabajo rediseñado (caja de color en la barra superior, menú compartido con «Principal», «Nuevo espacio» con disponibilidad por plan y breadcrumb de ancho fijo). Probado el 2026-12-18 en producción.
- Pantalla de carga al entrar a Lenio (20 frases, apertura variable según la hora del día, mínimo 2 s y máximo 15 s). Probada el 2026-12-18 en producción.
- Frases de Lenio en todos los cargadores (frases por área, cargador solo sobre el contenido de la pestaña dentro de una clase, un solo cargador de Lenio Lab). Probadas el 2026-12-18 en producción.
- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
- Año escolar elegido en el onboarding (paso «Año escolar» con calendario A o B, y la opción de omitirlo). Probado el 2026-12-18 en producción con un usuario nuevo en los dos recorridos. No se probó con una cuenta antigua (la base estaba vacía) ni entrar por invitación después de este cambio. La migración `SetWorkspaceActiveAcademicYearDefaultToZero` se aplicó sin errores.
