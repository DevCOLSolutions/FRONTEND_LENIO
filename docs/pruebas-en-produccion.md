# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Papelera general y eliminar años vacíos

*Estado: en las ramas `feat/papelera-general` (backend y frontend), sin publicar. Lleva una migración de base de datos: al desplegar el backend hay que correr el servicio `migrate`.*

**Qué cambió:** Ajustes del espacio tiene un grupo nuevo, **Papelera**, solo para el propietario y los administradores. Junta lo que ya tenía papelera (archivos del repositorio y tareas de clase) y suma **clases** y **años escolares**. Cada elemento muestra cuántos días le quedan y se puede restaurar o eliminar para siempre. Además, un año escolar sin clases ni estudiantes se puede eliminar aunque sea el activo (antes quedaba atrapado), y el espacio queda sin año hasta que crees otro.

- [ ] En Ajustes del espacio aparece «Papelera» (con una cuenta propietaria o administradora). Con un docente que no administra el espacio, no aparece.
- [ ] Un año escolar activo sin clases: en Años escolares aparece «Eliminar». Al confirmar, el espacio queda sin año y el año está en la papelera.
- [ ] Un año con clases sigue sin poder eliminarse y dice por qué.
- [ ] Restaurar un año desde la papelera lo deja en planeación. Si ya existe otro año con el mismo nombre, avisa que no se puede restaurar.
- [ ] Archivar una clase y luego eliminarla: el aviso dice que pasa a la papelera. La clase aparece en Papelera.
- [ ] Restaurar una clase de la papelera la deja archivada, con sus tareas, notas y asistencia intactas, y su carpeta del repositorio reaparece.
- [ ] Eliminar para siempre una clase o un año pide confirmación y, al aceptar, lo quita de la lista.
- [ ] Una tarea y un archivo del repositorio eliminados aparecen también en esta Papelera, y restaurarlos funciona.
- [ ] Un elemento al que le quedan 3 días o menos se ve en rojo.
- [ ] Papelera vacía muestra «La papelera está vacía».
- [ ] Al eliminar algo en otra pantalla y abrir la Papelera (aunque ya la hubieras abierto antes), el elemento aparece sin recargar la página.
- [ ] En el menú del avatar (barra superior), «Papelera» lleva a la papelera general si eres propietario o administrador, y a la papelera de tus archivos si eres docente sin esos permisos.
- [ ] Eliminar todas las clases de un año (a la papelera) y luego eliminar el año: se deja.
- [ ] Restaurar una clase cuyo año está en la papelera avisa que primero hay que restaurar el año; al restaurar el año y luego la clase, funciona.
- [ ] En la papelera, cada clase se ve con su color e ícono, las tareas con el color de su clase, los archivos según su extensión (PDF, Word, Excel, imagen) y las carpetas con su color y la etiqueta «Carpeta».
- [ ] En Clases hay un selector de estado (Todas, Activas, Archivadas) y muestra cuántas están archivadas.

## Ya probado en producción

- Selector de espacios de trabajo rediseñado (caja de color en la barra superior, menú compartido con «Principal», «Nuevo espacio» con disponibilidad por plan y breadcrumb de ancho fijo). Probado el 2026-12-18 en producción.
- Pantalla de carga al entrar a Lenio (20 frases, apertura variable según la hora del día, mínimo 2 s y máximo 15 s). Probada el 2026-12-18 en producción.
- Frases de Lenio en todos los cargadores (frases por área, cargador solo sobre el contenido de la pestaña dentro de una clase, un solo cargador de Lenio Lab). Probadas el 2026-12-18 en producción.
- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
- Año escolar elegido en el onboarding (paso «Año escolar» con calendario A o B, y la opción de omitirlo). Probado el 2026-12-18 en producción con un usuario nuevo en los dos recorridos. No se probó con una cuenta antigua (la base estaba vacía) ni entrar por invitación después de este cambio. La migración `SetWorkspaceActiveAcademicYearDefaultToZero` se aplicó sin errores.
