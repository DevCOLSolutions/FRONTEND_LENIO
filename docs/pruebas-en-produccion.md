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

### Asistente de nueva clase: seis pasos

*Estado: en la rama `feat/asistente-nueva-clase`, sin publicar. Solo frontend (el backend ya funciona; el prompt `docs/prompt-backend-plantillas-de-escala.md` deja el modelo de plantillas correcto).*

- [ ] El asistente tiene seis pasos: datos curriculares, datos de la clase, periodos, escala de valoración, estilo y revisar y crear.
- [ ] Datos curriculares pregunta primero área, asignatura, grado y grupo, y el año escolar (los años en planeación se marcan «En planeación»).
- [ ] Datos de la clase trae el nombre sugerido con la asignatura y el grupo, el salón y el horario.
- [ ] Periodos: se elige bimestres, trimestres, semestres o personalizado; las fechas salen repartidas con las del año escolar y un aviso dice que son aproximadas; el asterisco rojo marca que son obligatorios.
- [ ] Escala de valoración: se eligen los niveles de desempeño y se define el rango; los niveles no se pisan (por ejemplo 1,0 a 2,9 y 3,0 a 3,9) y cada uno se ajusta con el botón de su tarjeta. Ya no se pregunta cuantitativa o cualitativa.
- [ ] Estilo: llega con un color y un ícono propuestos, hay una tarjeta de vista previa y «Sorprenderme otra vez» los cambia.
- [ ] Revisar y crear: resumen en una tarjeta con lápiz para editar cada dato. Crear la clase la deja en el año elegido; si el año estaba en planeación y no había otro activo, pasa a «Actual».
- [ ] La pantalla de éxito muestra solo el ícono, el nombre, el año y tres botones.
- [ ] En Configuración, en Escalas de valoración, la escala nacional de desempeños se muestra como «Solo niveles: el rango lo define cada clase» y se puede abrir y editar sin errores.
- [ ] Se puede crear una escala solo con niveles (sin números) y aparece en el asistente de nueva clase como opción; al elegirla, el rango se configura a mano.
- [ ] Se pueden crear dos clases del mismo grado y grupo con distinta asignatura; con la misma asignatura el aviso de duplicado sigue saliendo.

## Ya probado en producción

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
