# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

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
