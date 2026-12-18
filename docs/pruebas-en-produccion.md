# Pruebas en producción

Lista de lo que hay que probar en `app.uselenio.com` después de cada pase a `main`. Cada tarea terminada agrega su sección; al probarla en producción se marca y, cuando todo salió bien, se pasa a «Ya probado».

**Cómo usarla:** usa correos de prueba tuyos (las invitaciones y los códigos mandan correos de verdad) y una ventana privada del navegador para no arrastrar sesiones viejas.

## Pendiente de probar

### Pantalla de carga al entrar a Lenio

*Estado: en la rama `feat/pantalla-de-carga-al-entrar`, sin publicar. Solo frontend.*

**Qué cambió:** al entrar a un espacio (después del onboarding, al iniciar sesión o al recargar) aparece una pantalla del color del rail lateral con el logo animado (pausado) y Lenio va diciendo qué está haciendo, una frase tras otra y cada una con su duración («Hola, {nombre}. Estoy preparando tu espacio de trabajo…», «Estoy abriendo tus clases…», y así hasta «Ya casi: estoy abriendo tu espacio…»). Se abre cuando ya cargaron las clases, los años, los documentos y el saludo, así que no se ven esqueletos ni saltos.

- [ ] Recargar el inicio de un espacio con clases: sale la pantalla (con el color del rail lateral) con el logo armándose y las frases cambiando con fundido, la primera ya con tu nombre (sin que el nombre aparezca de golpe después), y luego abre el inicio ya completo (saludo, accesos, barra lateral con clases y año), sin esqueletos ni saltos.
- [ ] Terminar el onboarding con un correo nuevo: sale la pantalla y abre el espacio sin esqueletos.
- [ ] Iniciar sesión con una cuenta que ya existe: también sale y abre completo.
- [ ] Un espacio sin año escolar (omitido en el onboarding) abre igual, sin quedarse cargando.
- [ ] Navegar entre clases, agenda, configuración y volver al inicio: la pantalla **no** vuelve a salir.
- [ ] Con carga rápida, igual se alcanzan a ver al menos dos frases y la de cierre «Ya casi…» antes de abrir.
- [ ] Con carga lenta, las frases avanzan y se quedan en «Estoy afinando los últimos detalles…» hasta que todo llega.
- [ ] Con internet muy lenta, la pantalla se abre sola como máximo a los 15 segundos, sin quedarse pegada.


## Ya probado en producción

- Invitaciones por correo (crear cuenta con código dentro del modal, sin pasar por el login) y pantalla de espacio suspendido o archivado. Probadas el 2026-12-18.
- Guardar la personalización del espacio sin el error de ícono. Probado el 2026-12-18.
- Año escolar elegido en el onboarding (paso «Año escolar» con calendario A o B, y la opción de omitirlo). Probado el 2026-12-18 en producción con un usuario nuevo en los dos recorridos. No se probó con una cuenta antigua (la base estaba vacía) ni entrar por invitación después de este cambio. La migración `SetWorkspaceActiveAcademicYearDefaultToZero` se aplicó sin errores.
