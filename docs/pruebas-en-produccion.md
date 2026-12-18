# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Año escolar elegido en el onboarding

*Estado: en `dev`, sin publicar. Backend (`fix/anio-escolar-elegido-en-onboarding`) y frontend (`fix/anio-escolar-elegido-en-onboarding`) van juntos al mismo pase.*

**Qué cambió:** Lenio ya no crea solo un año escolar con el año actual. El onboarding tiene un paso nuevo, «Año escolar» (después de «Tus áreas»), donde la persona elige el año en que empieza, el **calendario** de su colegio (A o B) y la fecha de inicio y de finalización. Se puede omitir. El nombre del año sale del calendario: A da `2026` y B da `2026-2027` (es solo el nombre; el año escolar se ubica por su fecha de inicio).

**Al desplegar:** el backend trae una migración (`SetWorkspaceActiveAcademicYearDefaultToZero`) que solo cambia el valor por defecto de una columna; no toca filas existentes. La aplica sola el contenedor `migrate` con `docker compose up -d --build api migrate`.

**Con un usuario nuevo (correo que nunca entró):**
- [ ] En el onboarding aparece el paso «Año escolar» entre «Tus áreas» y «Tu espacio», y el indicador de pasos muestra 4.
- [ ] Sin elegir calendario y fechas, el botón «Crear mi año escolar» está apagado.
- [ ] Con Calendario A el año se llama `2026`; con Calendario B, `2026-2027`. El nombre se ve en el paso antes de crear.
- [ ] Crear el año con fechas válidas pasa a «Tu espacio», sin errores.
- [ ] Ya dentro de la app, en la configuración de años escolares aparece ese año, **activo**, con el nombre, el calendario y las fechas que elegiste (no las del 15 de enero al 30 de noviembre).
- [ ] Volver atrás desde «Tu espacio» al paso del año muestra «ya está creado», sin pedir otra vez los datos ni dar error de duplicado.
- [ ] Una fecha de cierre anterior a la de inicio no deja crear el año.

**Omitiendo el año (otro correo nuevo):**
- [ ] «Omitir por ahora» pasa al siguiente paso sin errores.
- [ ] La app abre sin errores: inicio, clases, estudiantes, agenda y configuración cargan, vacías pero sin fallos.
- [ ] Intentar crear una clase dice que primero hay que crear el año escolar (no un error raro).
- [ ] Crear el año desde la configuración y luego crear una clase funciona normal.

**Lo que no debe haber cambiado:**
- [ ] Una cuenta que ya existía conserva su año escolar y sus clases como estaban.
- [ ] Entrar por invitación a un espacio ajeno sigue funcionando.

**Cosa conocida a vigilar:** una institución creada desde el onboarding («Crear mi institución») ahora también nace **sin año escolar**; hay que crearlo después. Si eso resulta incómodo, se anota como mejora aparte.

## Ya probado en producción

- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
