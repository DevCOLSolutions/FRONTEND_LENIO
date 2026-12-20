# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Tablero de la clase: progreso de configuración y tarjetas

*Estado: en la rama `feat/progreso-clase`, sin publicar. Depende del endpoint `GET /classes/{classId}/setup-progress` del backend (rama `feat/progreso-configuracion-clase`): se despliega primero el backend y después el frontend.*

- [ ] Al entrar a una clase nueva aparece «Configura tu clase» con la barra y los ocho pasos; los listos van marcados y los que faltan tienen botón.
- [ ] Cada pendiente lleva a donde se resuelve: Periodos, Escala de valoración, Horario y Descriptores abren Configuración directo en su sección; Estudiantes, Planilla, Recursos y Primera tarea abren su pestaña.
- [ ] El tablero carga el progreso con una sola consulta (`setup-progress`) y se actualiza solo: al agregar estudiantes, guardar un horario, armar la planilla o subir un archivo y volver al tablero, el paso cambia sin recargar la página; también al volver a la pestaña del navegador.
- [ ] Al agregar estudiantes (o configurar lo que falta) y volver al tablero, el paso queda marcado y la barra avanza.
- [ ] Planilla, Horario y Descriptores se marcan listos con que UN periodo los tenga (la información cambia entre periodos, y el resumen debe verse desde el primero). Una clase sin planilla, sin horario o sin descriptores en ningún periodo los deja pendientes.
- [ ] Cuando los ocho pasos están listos, la tarjeta «Configura tu clase» desaparece del tablero.
- [ ] Mientras falte algún paso, el tablero muestra solo la tarjeta de progreso. Cuando los ocho están listos, el tablero muestra siete tarjetas con imagen en rejilla, sin columna larga: datos de la clase, próxima clase, estudiantes, tareas por vencer, periodos y valoración, y dos «Próximamente».
- [ ] «Próxima clase» muestra el siguiente día y hora de un horario semanal; con horario rotativo avisa que se mira en Asistencia.
- [ ] «Tareas por vencer» muestra solo tareas publicadas con fecha límite, ordenadas, con «Vence mañana», «Vence en 3 días»…

### Ajustes de interfaz: hero, barra de IA y sidebar

*Estado: en la rama `feat/ajustes-ui-hero-y-sidebar` (solo frontend), sin publicar.*

- [ ] En el panel lateral, «Años escolares» aparece abierto al entrar.
- [ ] La barra de IA aparece abierta al entrar a una página que no sea el hero. Si la cierras, se queda cerrada al cambiar de página y al recargar, hasta que la abras.
- [ ] Al cargar una página con la barra cerrada, no se ve cerrándose.
- [ ] El saludo del hero no deja un hueco cuando ocupa un solo renglón, y no salta al aparecer.
- [ ] Al pulsar «Nueva conversación» en el hero, la portada vuelve deslizándose suave, sin cambiar de golpe.

## Ya probado en producción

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
