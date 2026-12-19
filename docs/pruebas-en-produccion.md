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

### Tope de espacios personales según el plan

*Estado: en las ramas `feat/tope-espacios-personales` (backend y frontend), sin publicar. Sin migración de base de datos.*

**Qué cambió:** el servidor dejó de limitar a un solo espacio personal para todos y usa el tope del plan (Lite 1, Go 3, Pro 7), el mismo que ya muestra el selector «Nuevo espacio».

- [ ] Con un plan que permita más de un espacio personal, el selector «Nuevo espacio» dice que se puede crear y el servidor lo permite (se crea).
- [ ] Al llegar al tope del plan, el selector lo marca como no disponible. Si se fuerza por otra vía, el aviso dice «Has alcanzado el límite de espacios personales de tu plan».
- [ ] Crear un espacio institucional no se ve afectado por el tope personal.
- [ ] Quien tiene más espacios de los que permite su plan no pierde ninguno.

### Asistente para crear un espacio de trabajo

*Estado: en la rama `feat/asistente-crear-espacio` (solo frontend), sin publicar.*

**Qué cambió:** «Nuevo espacio» abre un asistente con barra lateral de pasos, en lugar del formulario largo. El personal tiene 4 pasos (tu espacio, color e ícono, agregar miembros, revisar) y el institucional 5 (institución, ubicación y contacto, color e ícono, agregar miembros, revisar). El color e ícono elegidos se guardan al crear, las invitaciones del paso de miembros salen cuando el espacio ya existe, y al final hay una pantalla de éxito con el botón «Entrar a mi espacio de trabajo» (ya no entra solo). Además, los espacios sin color ya no se ven grises: usan Salvia.

- [ ] Nuevo espacio → Personal abre el asistente de 4 pasos, sin campos de institución y con el paso de miembros.
- [ ] Nuevo espacio → Institucional abre el asistente de 5 pasos con sus datos de institución.
- [ ] En «Agregar miembros» se puede escribir un correo, elegir rol y agregarlo con el botón o con Enter; no deja repetir ni correos mal escritos, y se puede quitar. Es opcional: se puede continuar sin nadie.
- [ ] Al crear con miembros, llegan las invitaciones por correo (usa correos tuyos) y la pantalla final dice cuántas se enviaron. Si alguna falla, la nombra y el espacio queda creado igual.
- [ ] Al terminar sale «¡Tu espacio está listo!» y no se puede cerrar con Esc ni con clic afuera: solo con «Entrar a mi espacio de trabajo», que abre el espacio nuevo.
- [ ] Sin nombre no deja continuar y marca el campo; con nombre sí.
- [ ] En «Color e ícono» viene elegido Salvia, se ve una vista previa y los cambios se reflejan.
- [ ] En «Revisar» se ven los datos y el lápiz de cada fila lleva a su paso.
- [ ] Al crear, el espacio nuevo aparece con el color y el ícono elegidos en el selector y en la barra superior.
- [ ] Al crear un personal estando en el tope del plan, el asistente muestra el aviso del límite.
- [ ] Los espacios que antes se veían grises ahora se ven en Salvia.

## Ya probado en producción

- Papelera general del espacio (Ajustes → Papelera: años escolares, clases, tareas y archivos, con ícono y color propios, días restantes, restaurar y eliminar para siempre), eliminar un año sin clases —también el activo—, clases archivadas visibles con selector de estado, la papelera que se actualiza al abrirse y el botón «Papelera» del avatar que lleva a la papelera general. Probados el 2026-12-19 en producción.
- Selector de espacios de trabajo rediseñado (caja de color en la barra superior, menú compartido con «Principal», «Nuevo espacio» con disponibilidad por plan y breadcrumb de ancho fijo). Probado el 2026-12-18 en producción.
- Pantalla de carga al entrar a Lenio (20 frases, apertura variable según la hora del día, mínimo 2 s y máximo 15 s). Probada el 2026-12-18 en producción.
- Frases de Lenio en todos los cargadores (frases por área, cargador solo sobre el contenido de la pestaña dentro de una clase, un solo cargador de Lenio Lab). Probadas el 2026-12-18 en producción.
- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
- Año escolar elegido en el onboarding (paso «Año escolar» con calendario A o B, y la opción de omitirlo). Probado el 2026-12-18 en producción con un usuario nuevo en los dos recorridos. No se probó con una cuenta antigua (la base estaba vacía) ni entrar por invitación después de este cambio. La migración `SetWorkspaceActiveAcademicYearDefaultToZero` se aplicó sin errores.
