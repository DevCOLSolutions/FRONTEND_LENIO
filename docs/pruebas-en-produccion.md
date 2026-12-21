# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Modales de eliminar estándar y avisos de la papelera, de eliminar clase

- [ ] Mandar una carpeta o un archivo a la papelera abre el diálogo de confirmación de Lenio (etiqueta «Papelera» arriba, acción en rojo a la izquierda y Cancelar a la derecha) y sale el aviso «Mandamos tu carpeta a la papelera» abajo al centro, con el botón «Deshacer» arriba a la derecha, en lugar del de cerrar (sin botón debajo). Al pulsarlo se recupera y aparece «Lo recuperamos», ese sí con botón de cerrar. Igual con «Reintentar» en los errores de subida.
- [ ] Al mandar a la papelera una carpeta con contenido, el diálogo dice cuántos elementos tiene adentro y que se van con ella; si está vacía no dice nada. Un archivo nunca lo menciona.
- [ ] Borrar para siempre y Vaciar papelera usan el mismo diálogo y piden escribir el nombre (o «Vaciar papelera») para habilitar el botón; junto al nombre hay un botón de copiar que lo copia al portapapeles; sin el texto exacto el botón queda apagado; al terminar salen avisos abajo al centro.
- [ ] Eliminar o archivar una clase (desde la lista y desde Ajustes de la clase) usa el mismo diálogo y dice que el propietario del espacio la puede recuperar durante 30 días; al terminar salen «Mandamos tu clase a la papelera» o «Archivamos tu clase». Restaurar: «Recuperamos tu clase».
- [ ] Mientras elimina, el diálogo no se puede cerrar y el botón muestra el cargando.

- [ ] Eliminar un año escolar usa el mismo diálogo, sin comillas en el nombre: «¿Eliminar el año 2027?».

- [ ] Subir un archivo con nombre larguísimo: en el modal el nombre se corta con «…» y el botón de quitar sigue a la vista, sin salirse del cuadro.
- [ ] Propiedades de un archivo (menú ⋯ o panel de detalle) dice «Propiedades del archivo», con su ícono de tipo, nombre completo y tamaño, y solo el botón Cerrar. Propiedades de una carpeta sigue diciendo «Editar carpeta».

- [ ] Editar una carpeta (menú ⋯ → Propiedades): cambiar el nombre o el color y pulsar Guardar cambios guarda de verdad, sale «Guardamos tu carpeta» abajo al centro y la lista y la ruta muestran el cambio. Antes no guardaba nada.
- [ ] Renombrar a un nombre que ya existe en esa carpeta no cierra el modal y sale «Ya tienes una carpeta con ese nombre en este lugar.». La carpeta que crea Lenio para la clase no se deja renombrar (sí cambiar el color).
- [ ] Editar una carpeta con descripción no la borra (se conserva la que tenía).

- [ ] Propiedades de un archivo (requiere el backend de renombrar, rama `feat/renombrar-archivos`): ahora el nombre se puede cambiar. Al abrirlo se selecciona solo el nombre, sin la terminación (.pdf). Guardar muestra «Guardamos tu archivo» y la lista cambia. Quitar o cambiar la terminación no deja: si la quitas la conserva y si la cambias dice que el tipo no se puede cambiar. Un nombre repetido en la carpeta dice «Ya tienes algo con ese nombre en esta carpeta.». Renombrar un documento de Lenio también funciona.

### Documentos de Lenio Lab dentro del repositorio (requiere el backend `feat/documentos-lab-en-repositorio`)

- [ ] Crear un documento desde «Nuevo» dentro de una carpeta: nace en esa carpeta y abre el lienzo. En la Galería avisa que es solo para imágenes.
- [ ] Los documentos de Lab salen en el repositorio con su ícono y terminación .lenio. Al abrirlos (clic, «Abrir» en el menú o en Detalles) se abre el lienzo, no una vista previa. «Descargar» baja el .lenio.
- [ ] Renombrar, mover, compartir y mandar a la papelera un documento desde el repositorio; recuperarlo de la papelera. Si tiene planeaciones, mandarlo a la papelera avisa que mejor lo archive.
- [ ] Quien no lo creó (ni es propietario o administrador) no puede mover, renombrar ni eliminarlo: sale un aviso claro.
- [ ] Favoritos: la estrella de un documento en Lenio Lab y en el repositorio es la misma; el favorito aparece en el panel lateral y abre el lienzo.
- [ ] Filtro «Archivados» (botón de filtros del repositorio general): muestra los documentos archivados en Lab de todo el repositorio, con «En {carpeta}». Al desarchivar en Lab vuelven a su carpeta.
- [ ] Recientes del panel lateral: un documento abierto sale y abre el lienzo.

### Archivos de la clase: cargador, botón Subir, menú de la carpeta y modal de subir

*Estado: en la rama `feat/archivos-clase` (solo frontend), sin publicar.*

- [ ] Al entrar al tablero de una clase se ve el cargador de Lenio con su frase («Estoy revisando cómo va la configuración de tu clase…»), no la página en blanco con un recuadro.
- [ ] En Archivos de una clase, al lado del «+» hay un botón «Subir»: abre de una vez la ventana de subir archivo en la carpeta en la que estás.
- [ ] En la ruta de carpetas, tras la última carpeta hay una flecha hacia abajo. Al pulsarla sale el menú de crear (carpeta, subir archivo y los documentos de Lenio Lab) y lo creado queda en esa carpeta.
- [ ] El menú «+» y el de la flecha ya no traen «Subir archivo» en Archivos de la clase (el botón «Subir» está al lado). En el Repositorio general el menú «Nuevo» sigue con «Subir archivo».
- [ ] El modal de subir tiene el estilo del resto de la app: sin ícono en el título, sin mencionar al proveedor de almacenamiento, sin la opción de recurso público institucional, con la ilustración de Lenio en la zona de soltar, alto fijo y pie estándar.
- [ ] El modal dice cuánto espacio te queda de tu plan. Si los archivos elegidos no caben, sale un aviso (Alert) y el botón de subir se desactiva hasta quitar archivos.
- [ ] Al confirmar en «Subir», el modal se cierra de inmediato y el avance sale como aviso abajo al centro («Subiendo 2 de 5 archivos» con barra). Al terminar sale un aviso de éxito; si alguno falla, un aviso de error con botón «Reintentar» que vuelve a subir solo los fallidos.
- [ ] Soltar archivos sobre el Repositorio también muestra el avance en ese aviso abajo al centro.
- [ ] Al crear una carpeta sale «Se creó tu carpeta» con el ícono de la carpeta en su color, y dice dónde quedó. Si el nombre ya existía, dice «quedó como Talleres (1)» (requiere el backend de `docs/prompt-backend-carpeta-repetida.md`; mientras tanto sale «No pudimos crear tu carpeta»).
- [ ] Los avisos de subida dicen a qué carpeta se subió; con un archivo llevan el ícono de su tipo, con varios el de la carpeta. Subir al nivel raíz dice «tu repositorio».
- [ ] La zona de soltar del modal de subir muestra la mano (cursor pointer).
- [ ] Los avisos nuevos (Alert) salen abajo al centro, con botón de cerrar, y se van solos.
- [ ] La casilla de los pasos de «Configura tu clase» es la de shadcn (cuadrada con esquinas suaves), no un círculo.
- [ ] Un archivo de más de 25 MB (por ejemplo, uno de 40 MB) se sube sin error.
- [ ] La flecha sale en la carpeta de la clase y en las subcarpetas, y funciona igual en las tres vistas («Todos los archivos», «Compartidos con estudiantes» y «Solo para mí»).

### Ajustes de interfaz: hero, barra de IA y sidebar

*Estado: en la rama `feat/ajustes-ui-hero-y-sidebar` (solo frontend), sin publicar.*

- [ ] En el panel lateral, «Años escolares» aparece abierto al entrar.
- [ ] La barra de IA aparece abierta al entrar a una página que no sea el hero. Si la cierras, se queda cerrada al cambiar de página y al recargar, hasta que la abras.
- [ ] Al cargar una página con la barra cerrada, no se ve cerrándose.
- [ ] El saludo del hero no deja un hueco cuando ocupa un solo renglón, y no salta al aparecer.
- [ ] Al pulsar «Nueva conversación» en el hero, la portada vuelve deslizándose suave, sin cambiar de golpe.

## Ya probado en producción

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
