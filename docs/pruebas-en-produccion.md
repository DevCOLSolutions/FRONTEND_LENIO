# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Estudiantes de la clase: texto de pegar la lista y avisos nuevos

*Estado: en la rama `feat/estudiantes-clase` (solo frontend), sin publicar.*

- [ ] Una clase sin estudiantes dice «Simplemente copia tu lista y pégala aquí…», sin nombrar Excel ni Google Sheets.
- [ ] Los avisos de Estudiantes salen abajo al centro con texto cercano: pegar la lista, registrar, agregar uno, editar, retirar, reincorporar y eliminar (uno o varios), foto (subir, quitar, muy pesada, formato), descargar la lista y trasladar.
- [ ] Un código repetido al agregar un estudiante sigue marcando el campo.
- [ ] La lista tiene la columna «Estado» y el menú «Filtros» (estado, desempeño y orden); «Limpiar» deja todo como al principio.
- [ ] La columna «Correo» está apagada por defecto; al activarla se ve en gris y el ícono copia el correo sin abrir el panel.
- [ ] En el panel del estudiante, «Editar», «Trasladar», «Retirar» y (solo sin historial) el ícono de eliminar están arriba; abajo solo «Cerrar».
- [ ] Al trasladar solo aparecen clases activas del mismo grado, asignatura y año.
- [ ] El (?) del diálogo de traslado explica qué pasa con las notas y la asistencia. Requiere el backend con los traslados desplegado.
- [ ] Trasladar a uno o varios: aviso, salen de asistencia, planilla y dinámicas del origen, quedan como «Trasladado» en la lista y aparecen en la clase destino.
- [ ] Los trasladados no salen en la lista principal ni en el conteo; se ven en Filtros → «Trasladados», con «Trasladado en <periodo>», sin nota, desempeño, asistencia ni riesgo.
- [ ] Trasladar, retirar y reincorporar admiten un motivo; el panel muestra en «Historial» cada movimiento con fecha, hora, quién y motivo, y retirar dos veces deja los dos registros.
- [ ] Con un periodo cerrado: la definitiva llega al destino y el panel muestra en «Historial» el traslado con «Cuenta» o «Referencia».
- [ ] Nombres, apellidos y código se escriben en mayúsculas solos, sin que el cursor salte al final.
- [ ] En un espacio personal no aparecen documento, nacimiento, género, dirección, ciudad, acudiente, emergencia ni datos de salud: ni en el panel del estudiante, ni al editar, ni al agregar, ni como columnas al descargar. En uno institucional sigue todo.
- [ ] Editar y guardar a un estudiante en un espacio personal no borra ni rellena esos datos ocultos.
- [ ] En un espacio personal el código no aparece (lista, panel, editar, agregar, pegar lista ni descarga); el servidor lo asigna solo. En uno institucional se puede traer la numeración del colegio, solo número o con prefijo.
- [ ] «Agregar estudiantes» permite ir uno a uno o pegar la lista, y la lista separa apellidos y nombres igual que en la clase vacía.
- [ ] Los estudiantes sin foto tienen un color de Lenio distinto según su nombre, igual en la lista, el panel, el tablero y las herramientas, y no cambia al recargar.
- [ ] Al registrar la lista pegada se ve la tabla cargando y luego los estudiantes, sin saltar ni volver a la pantalla de pegar. Al cambiar de periodo la tabla no parpadea.
- [ ] Retirar a uno o varios (panel o lista): con motivo opcional; si tiene notas o asistencia pide escribir el nombre (o «Retirar estudiantes»). Sale de la lista, asistencia, planilla y dinámicas, y se ve en Filtros → «Retirados» con «Retirado en <periodo>»; el panel muestra fecha y motivo.
- [ ] Reincorporar (panel o lista) lo devuelve con sus notas; las sesiones de mientras estuvo fuera no le cuentan como falta.
- [ ] «Eliminar» solo aparece para quien no tiene notas, asistencia ni traslados; volver a agregar a un retirado lo reincorpora sin duplicarlo.

### Ajustes de interfaz: hero, barra de IA y sidebar

*Estado: en la rama `feat/ajustes-ui-hero-y-sidebar` (solo frontend), sin publicar.*

- [ ] En el panel lateral, «Años escolares» aparece abierto al entrar.
- [ ] La barra de IA aparece abierta al entrar a una página que no sea el hero. Si la cierras, se queda cerrada al cambiar de página y al recargar, hasta que la abras.
- [ ] Al cargar una página con la barra cerrada, no se ve cerrándose.
- [ ] El saludo del hero no deja un hueco cuando ocupa un solo renglón, y no salta al aparecer.
- [ ] Al pulsar «Nueva conversación» en el hero, la portada vuelve deslizándose suave, sin cambiar de golpe.

## Ya probado en producción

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
