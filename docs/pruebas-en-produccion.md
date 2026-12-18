# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Selector de espacios de trabajo rediseñado

*Estado: en la rama `feat/selector-de-espacios`, sin publicar. Solo frontend.*

**Qué cambió:** el selector de la barra superior es ahora solo la caja de color del espacio con su icono (el nombre sale al pasar el mouse). El del panel lateral conserva el nombre. Los dos abren el mismo menú: cada espacio con su caja de color, su nombre y su tipo; el actual marcado con su color y una palomita; y el **espacio principal** (el personal de la cuenta) primero y con la etiqueta «Principal». Abajo hay dos botones: **Nuevo espacio** y **Ajustes**. «Nuevo espacio» abre dos tarjetas (personal e institucional) que dicen si puedes crearlo según tu plan.

- [ ] En la barra superior se ve solo la caja de color con el icono del espacio actual, sin nombre ni flecha. Al pasar el mouse aparece el nombre.
- [ ] Al pulsarla se abre el menú: primero «Principal» (tu espacio personal), luego los colaborativos y los institucionales, cada uno con su color. El actual se ve resaltado con su color y una palomita.
- [ ] Al pasar el mouse por una fila o por los botones de abajo, el texto y los iconos se siguen leyendo bien.
- [ ] Cambiar de espacio desde la barra superior lleva al otro espacio y mantiene la sección en la que estabas.
- [ ] En el panel lateral del inicio, el selector muestra la caja de color, el nombre y la flecha, y abre el mismo menú.
- [ ] «Ajustes» abre los ajustes del espacio actual.
- [ ] «Nuevo espacio» abre al lado las tarjetas de espacio personal y espacio institucional (la institucional con el degradado de Lenio arriba).
- [ ] Con un plan que ya llegó a su tope de espacios personales, la tarjeta personal sale atenuada con «Límite del plan» y no deja crearlo. Con una prueba institucional propia activa, la institucional sale atenuada con «En prueba».
- [ ] Elegir una tarjeta disponible abre el asistente de creación de ese tipo.
- [ ] Con una cuenta que solo tiene espacios institucionales, el menú no muestra «Principal».
- [ ] Al cargar, el selector muestra un cuadro gris de su tamaño, sin saltos.

### Pantalla de carga al entrar a Lenio

*Estado: en la rama `feat/pantalla-de-carga-al-entrar`, sin publicar. Solo frontend.*

**Qué cambió:** al entrar a un espacio (después del onboarding, al iniciar sesión o al recargar) aparece una pantalla del color del rail lateral con el logo animado (pausado) y Lenio va diciendo qué está haciendo, una frase tras otra y cada una con su duración («Hola, {nombre}. Estoy preparando tu espacio de trabajo…», «Estoy abriendo tus clases…», y así hasta «Ya casi: solo falta un último detalle…»). Se abre cuando ya cargaron las clases, los años, los documentos y el saludo, así que no se ven esqueletos ni saltos.

- [ ] Recargar el inicio de un espacio con clases: sale la pantalla (con el color del rail lateral) con el logo armándose y las frases cambiando con fundido, la primera ya con tu nombre (sin que el nombre aparezca de golpe después), y luego abre el inicio ya completo (saludo, accesos, barra lateral con clases y año), sin esqueletos ni saltos.
- [ ] Terminar el onboarding con un correo nuevo: sale la pantalla y abre el espacio sin esqueletos.
- [ ] Iniciar sesión con una cuenta que ya existe: también sale y abre completo.
- [ ] Un espacio sin año escolar (omitido en el onboarding) abre igual, sin quedarse cargando.
- [ ] Navegar entre clases, agenda, configuración y volver al inicio: la pantalla **no** vuelve a salir.
- [ ] Con carga rápida, igual se alcanzan a ver al menos dos frases y la de cierre «Ya casi…» antes de abrir.
- [ ] Con carga lenta, las frases avanzan y se quedan en «Estoy revisando que todo esté en orden…» hasta que todo llega.
- [ ] Con internet muy lenta, la pantalla se abre sola como máximo a los 15 segundos, sin quedarse pegada.


### Frases de Lenio en todos los cargadores

*Estado: en la rama `feat/frases-en-todos-los-cargadores`, sin publicar. Solo frontend.*

**Qué cambió:** los cargadores de dentro de la app ya no dicen «Cargando…». Cada pantalla muestra frases de Lenio de su área (clases, estudiantes, asistencia, evaluaciones, planeaciones, tareas, anuncios, ajustes de la clase, agenda, año escolar, Lenio Lab, repositorio, equipos, bandeja y ajustes del espacio). El fondo es el del contenedor principal, sin velo encima. Al hacer clic en un enlace, el cargador usa las frases de la pantalla a la que vas.

- [ ] Entrar a Clases, Agenda, Repositorio, Equipos, Bandeja y Ajustes: mientras carga se ve el logo y una frase de esa área («Estoy abriendo tus clases…», «Estoy cargando tu repositorio de archivos…», etc.), no «Cargando…».
- [ ] Dentro de una clase, cada pestaña muestra la frase suya: Estudiantes, Asistencia, Evaluaciones, Planeaciones, Tareas, Anuncios y Configuración.
- [ ] Lenio Lab: desde el clic en el menú hasta que abre se ve un solo cargador, con el logo de Lab y sus frases (ya no primero el de Lenio y luego el de Lab). Las frases alternan si tarda.
- [ ] En el inicio, el botón y el panel de «Conversaciones» no se ven por encima del cargador, y no se puede hacer clic en ellos mientras carga.
- [ ] Al hacer clic en un enlace del menú, el contenido anterior se tapa con el fondo del contenedor (sin quedar semitransparente) y sale la frase del área de destino.
- [ ] Dentro de una clase, al cambiar de pestaña (Estudiantes, Asistencia, Evaluaciones…), el cargador tapa solo el contenido de debajo de las pestañas: el encabezado y las pestañas se quedan a la vista. Al salir de la clase a otra sección, sí tapa toda el área.
- [ ] Los cargadores pequeños dentro de una sección (por ejemplo, los ajustes de una clase) muestran una frase sin cambiarla.
- [ ] En agenda, año escolar o Lenio Lab, si la carga tarda, las frases van alternando.
- [ ] La pantalla de entrada al espacio sigue con sus 20 frases, pero abre cada vez con una apertura distinta (según sea mañana, tarde o noche), nunca la misma dos veces seguidas, y sin usar tu nombre. Recarga 6 o 7 veces y comprueba que cambia.

## Ya probado en producción

- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
- Año escolar elegido en el onboarding (paso «Año escolar» con calendario A o B, y la opción de omitirlo). Probado el 2026-12-18 en producción con un usuario nuevo en los dos recorridos. No se probó con una cuenta antigua (la base estaba vacía) ni entrar por invitación después de este cambio. La migración `SetWorkspaceActiveAcademicYearDefaultToZero` se aplicó sin errores.
