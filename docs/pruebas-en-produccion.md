# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Ajustes de interfaz: hero, barra de IA y sidebar

*Estado: en la rama `feat/ajustes-ui-hero-y-sidebar` (solo frontend), sin publicar.*

- [ ] En el panel lateral, «Años escolares» aparece abierto al entrar.
- [ ] La barra de IA aparece abierta al entrar a una página que no sea el hero. Si la cierras, se queda cerrada al cambiar de página y al recargar, hasta que la abras.
- [ ] Al cargar una página con la barra cerrada, no se ve cerrándose.
- [ ] El saludo del hero no deja un hueco cuando ocupa un solo renglón, y no salta al aparecer.
- [ ] Al pulsar «Nueva conversación» en el hero, la portada vuelve deslizándose suave, sin cambiar de golpe.

### Años escolares: formulario, vistas y creación en planeación

*Estado: en la rama `feat/crear-anio-escolar`, sin publicar. Frontend + backend (rama aparte con el prompt de Gemini), sin migración.*

- «Crear año escolar» pide año en que empieza, calendario A o B y las dos fechas (con el formato de fechas de Lenio, por ejemplo «17 de ago de 2026»). Al elegir calendario, las fechas se rellenan con una sugerencia (A: de mediados de enero a finales de noviembre; B: de mediados de agosto a mediados de junio del año siguiente, según el año de inicio) y se pueden cambiar. Debajo, un resumen pequeño con las fechas y el nombre: «Tu año escolar se llamará 2026-2027 porque el calendario B abarca dos años» (y el equivalente para A).
- Un año escolar **siempre nace en planeación** (en el formulario y en el onboarding), sin cerrar ni tocar el año activo. Se activa solo cuando recibe su **primera clase**, si el espacio no tiene ya otro año activo. El formulario, el onboarding y el menú «Clases» lo avisan («Con tu primera clase se activa 2027»). Requiere el backend nuevo (`docs/prompt-backend-anio-se-activa-con-clases.md`): publicar el backend primero.
- En el menú lateral, el cuadrito del año sale corto según su nombre: «2026» se ve `26` y «2026-2027» se ve `26-27` (en «Años escolares» y en la lista de años). El encabezado de «Clases» muestra el nombre completo del año, o «Sin año escolar activo» si no hay.
- Con solo un año en planeación, la pantalla «Clases» y el menú lateral trabajan con él («Agrega tu primera clase»); al crear la clase el año pasa a activo.
- Un año en planeación no se puede iniciar mientras haya otro activo: la acción sale apagada y dice cuál es («Ya tienes un año activo: 2027. Ciérralo o regrésalo a planeación para iniciar este.»). Sin otro activo, pide tener clases: «Agrega clases para iniciar el año escolar.»
- Un año activo sin clases no ofrece «Cerrar año escolar» (no hubo nada que cerrar); con clases sí y se puede cerrar sin condiciones (los periodos viven en las clases, no en el año).
- La pantalla «Años escolares» tiene el botón «+ Crear» y, al final, un grupo de dos íconos (lista y tarjetas), todo del mismo alto. La lista es la vista por defecto y la elegida se recuerda en el navegador. Los estados tienen cada uno su color de la paleta de Lenio: Actual (Salvia), En planeación (Ámbar), Cerrado (Pizarra) y Archivado (Lavanda), en la lista, las tarjetas y el detalle del año. Cada tarjeta abre el año; el menú de acciones funciona sin abrirlo.
- La descripción de la pantalla es «Los años escolares de tu espacio de trabajo. Entra a uno para ver su detalle.».

## Ya probado en producción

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
