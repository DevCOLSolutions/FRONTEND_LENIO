# Plan por fases de Lenio y cómo funcionará el versionado

Fecha de la revisión: 2026-12-17. Es un documento de ordenamiento: no cambia código. Lo armé leyendo los documentos del frontend y del backend, las memorias del proyecto, el historial de git de los dos repositorios y los módulos de `apps/web`. Donde no pude comprobar algo lo digo; no inventé fechas, precios ni clientes.

**Cómo leer los estados**
- **Hecho:** hay código y commits que lo muestran.
- **A medias:** existe pero tiene huecos concretos (los nombro).
- **Pendiente:** no encontré código ni commits.
- **Sin verificar:** no pude comprobarlo leyendo el repositorio (por ejemplo, lo que está en el servidor o en los secretos).

**Quién lo hace:** *Frontend* (esta sesión), *Backend* (Gemini con prompts), *Dueño* (decisión o cuenta externa), *Abogados*, *Infra* (despliegue, dominio, servidores).

---

## 1. Dónde estamos hoy

| Módulo | Estado | Evidencia |
| --- | --- | --- |
| Acceso (correo con código, contraseña con segundo factor, Google, dispositivos) | Hecho | Commits del 15-dic (acceso, cuenta); `AuthenticationService.Google.cs`; límite de intentos en recuperación de contraseña. Sin verificar: la app de Google en producción (`plan-acceso-google.md`). |
| Onboarding | Hecho | Commit «onboarding: nuevo flujo en cinco pasos…», `plan-onboarding.md`. |
| Espacios, miembros y grupos | Hecho | Commits «configuración del espacio…», controladores `Workspaces`, `Teams`. |
| Clases (crear, configurar, archivar, restaurar, estudiantes, matrícula) | Hecho | Commits del 13 al 15-dic; límite de 60 estudiantes aplicado (commit `feat(planes)`). |
| Valoración y evaluación (escalas, estructuras, planilla, sábana anual, periodos) | Hecho | Commits del 16 y 17-dic; periodos con agregar/quitar y protección de datos con borrado confirmado y auditoría. |
| Asistencia | Hecho | Memoria `periodos-fechas-pendiente`. El «limpiar» que quedó anotado nunca se definió. |
| Tareas | Hecho, con una duda | Prompts de tareas, eliminar tareas y tareas en planilla. Sin verificar: cómo se reciben las entregas de estudiantes, porque no encontré un portal del estudiante. |
| Agenda y calendario | Hecho | Categorías, festivos por país, semanal y rotativo, bloqueo de eventos pasados (17-dic). |
| Repositorio de archivos | Hecho | Commit «repositorio: rediseño, compartir, recientes…», papelera, compartidos. |
| Lenio Lab (documentos, galería, secciones) | A medias | Documentos, galería y secciones ya conectados al backend (14-dic). Sin verificar: créditos de IA consumidos y saldo en el servidor (`plan-ia.md` decía «solo texto»). |
| IA de Lenio | A medias | Chat con streaming, consentimiento, contexto, 14 herramientas con tarjeta de aprobación (eventos, crear clase, crear escala). Faltan: memoria, proactividad, presencia en pantallas, más herramientas. |
| Planes y límites | A medias | Límites de clases y formatos aplicados en el backend; panel de facturación los muestra. **No hay cobro**: el botón dice «El pago estará disponible pronto» y el módulo `Billing` del backend solo tiene consultas. |
| Tablero de la clase | A medias | Seis tarjetas marcadas «Próximamente» (asistencia, próxima clase, tareas por vencer, estudiantes en alerta, actividad, archivos). |
| Comunicación (mensajes, avisos) | Pendiente | Ocultada en la barra; la carpeta `Inbox` del backend está vacía. |
| Notificaciones | Pendiente | No encontré nada más allá de menciones en ajustes. |
| Boletines e informes | Pendiente | El README del backend lo lista como fase futura; en el frontend solo hay exportar tablas. |
| Portal de estudiantes o acudientes | Pendiente | No encontré código. |
| Institucional / School (roles, gestión escolar, por plaza) | A medias | Existen páginas `academic/*` y `school-years`; la carpeta `Organizations` del backend está vacía; School no tiene IA por decisión. |
| Pagos y facturación real | Pendiente | Ver Planes. |
| Operación del backend (despliegue, observabilidad, seguridad) | A medias | Ver sección 3. |

---

## 2. Las tres fases

### Fase 1 — Lenio 1.0: lo que sale a producción

Criterio: un docente puede planear, evaluar y llevar su clase todo el año **sin perder datos, sin sorpresas de seguridad y con una IA acotada y confiable**. Lo que no cumple eso, no entra.

| # | Ítem | Estado | Quién | Depende de |
| --- | --- | --- | --- | --- |
| 1 | Seguridad: credenciales rotadas, fuera de los archivos de configuración, y arranque que falla sin configuración válida | Sin verificar | Backend + Dueño (rota las claves en cada proveedor) | Dueño |
| 2 | Aislamiento entre espacios probado (hoy es por convención en cada consulta, sin filtro global) con pruebas que intenten leer datos de otro espacio | Pendiente | Backend | — |
| 3 | Límite de intentos en los accesos (código, contraseña) y Redis obligatorio fuera de desarrollo | A medias | Backend | Infra (Redis) |
| 4 | Despliegue: dónde corre, dominio, HTTPS, variables de entorno, `Dockerfile`, pipeline de pruebas y publicación | Pendiente | Infra + Backend + Frontend | Decisión del dueño (pregunta 2) |
| 5 | Copias de seguridad de la base y archivos, y un ensayo de restauración | Pendiente | Infra | 4 |
| 6 | Observabilidad mínima: registros ordenados, salud (`/health` existe), alertas de errores | A medias | Backend + Infra | 4 |
| 7 | Datos que no se pierden: borrar notas con confirmación (`prompt-backend-borrar-notas.md`), migraciones con línea base limpia, protección de periodos (hecha) | A medias | Backend | — |
| 8 | Cerrar lo a medias de la interfaz: ocultar las rutas de desarrollo (`/dev/gradebook-bench`, `/dev/ui-gallery`), duplicados (`/mensajes` y `/inbox`, `/calendar` y `/agenda`), el tablero de la clase (terminar o quitar las seis tarjetas «Próximamente») | A medias | Frontend | — |
| 9 | Rendimiento: la auditoría del 12-dic midió 868 KB de JavaScript compartido y cero carga diferida; reverificar y corregir lo crítico | Sin verificar | Frontend | — |
| 10 | Planes: decidir si 1.0 cobra o no. Si cobra: pasarela de pago. Si no: «Próximamente» honesto y sin botones muertos | Pendiente | Dueño + Backend + Frontend | Pregunta 3 |
| 11 | IA de Lenio acotada: consentimiento, contexto y 14 herramientas ya hechas; créditos y modelo por plan con saldo real en el servidor | A medias | Backend + Frontend | — |
| 12 | Lo legal de la IA: textos del consentimiento, términos y privacidad revisados | Pendiente | Abogados | Abogados |
| 13 | Pruebas de los flujos principales de punta a punta (entrar, crear clase, calificar, asistencia, agenda) | Pendiente | Frontend + Backend | 4 |
| 14 | Informe mínimo para entregar notas (consolidado del periodo en PDF o Excel; hay exportar en la planilla) | A medias | Frontend + Backend | Pregunta 4 |

**Orden recomendado dentro de la Fase 1:** primero 1, 2, 3, 4, 5 (sin esto no se puede publicar de forma responsable); después 7, 8, 11, 12 y 13; al final 9, 10 y 14 según tus decisiones.

### Fase 2 — la siguiente actualización (1.1 en adelante): la IA nativa y la comunicación

Criterio: es lo que más valor agrega una vez que el producto ya está en manos de docentes. La IA de Lenio pasa de responder y proponer unas pocas acciones a **actuar sobre todo el producto, en las pantallas, con memoria y proactiva**, siempre con aprobación de la persona.

| # | Ítem | Estado | Quién | Depende de |
| --- | --- | --- | --- | --- |
| 1 | Más herramientas de la IA, de más a menos frecuente: crear tareas, modificar periodos (nunca borrar datos), editar y eliminar clases, escalas y estructuras, registrar asistencia | Pendiente | Backend + Frontend | Molde común de herramientas (hecho, ver 2) |
| 2 | Migrar las herramientas existentes al molde común, una por una al tocarlas | A medias (solo `delete_calendar_event`) | Backend | — |
| 3 | La IA dentro de las pantallas (planilla, asistencia, agenda), no solo en el chat | Pendiente | Frontend + Backend | 1 |
| 4 | Memoria aprobada por la persona: la IA recuerda cómo trabaja el docente | Pendiente | Backend + Frontend | Consentimiento ya hecho; ajustes legales |
| 5 | Proactividad: avisos de lo que requiere atención (tarea sin calificar, estudiantes en alerta) | Pendiente | Backend + Frontend | 3, 4 y notificaciones (7) |
| 6 | Documentos en el lienzo con la IA (Lenio Lab) | Pendiente | Frontend + Backend | Créditos reales (Fase 1, ítem 11) |
| 7 | Notificaciones dentro de Lenio y por correo | Pendiente | Backend + Frontend | — |
| 8 | Comunicación: mensajes y avisos | Pendiente | Backend + Frontend | 7 |
| 9 | Boletines e informes completos | Pendiente | Backend + Frontend | Pregunta 4 |
| 10 | Tablero de la clase completo | A medias | Frontend | Datos de 7 y 8 |
| 11 | Ajustes cortos ya anotados en `pendientes-siguiente-version.md`: vínculo estructura-plantilla, ventana de 24 h expuesta por el servidor, ciclo rotativo que siga al periodo, huella de auditoría en columnas propias | Pendiente | Backend + Frontend | — |
| 12 | Cobro con pasarela, si no entró en 1.0 | Pendiente | Backend + Frontend | Pregunta 3 |

### Fase 3 — la actualización posterior: ampliar el alcance

Criterio: ideas más grandes que solo conviene empezar cuando la base de 1.0 y 1.1 esté estable. Algunas salen de documentos del repositorio; otras son hipótesis que debes validar.

| # | Ítem | Origen | Quién |
| --- | --- | --- | --- |
| 1 | Agentes de IA (1 en Lite, 3 en Go, ilimitados en Pro) y generación de imágenes (Pro) | `planes-lenio.md`, hoy «próximamente» | Backend + Frontend |
| 2 | School con IA (hoy sin IA por decisión) y gestión escolar completa por plaza | `planes-lenio.md`, carpeta `Organizations` vacía | Backend + Frontend |
| 3 | Flujos de aprobación y requerimientos institucionales, con pistas de auditoría para acreditaciones ISO (21001, 9001, 27001) | Plan de producción del backend, doc 04 | Backend |
| 4 | Conocimiento curricular real con cita de la fuente | `plan-ia-contexto-y-privacidad.md`, fase 6 | Proyecto aparte |
| 5 | Portal de estudiantes y acudientes | Hipótesis, sin documento: validar si lo necesitas | Por definir |
| 6 | Aplicación móvil y segundo idioma | Hipótesis (hay carpeta `messages/en`, sin verificar su uso) | Por definir |

---

## 3. Qué falta para publicar la versión 1

Resumen de lo que bloquea la primera publicación, en orden:

1. **Seguridad de secretos.** El plan de producción del backend (octubre) decía que había claves reales de correo, almacenamiento y firma de sesión en el archivo de configuración. El repositorio del backend ya tiene git y `.gitignore`, pero **no puedo verificar** si las claves se rotaron y salieron de los archivos (no leí la configuración real a propósito). Tú sabes si se hizo; si no, es lo primero.
2. **Dónde y cómo se despliega.** No hay `Dockerfile` ni pipeline en ninguno de los dos repositorios. Sin esa decisión no hay primera publicación.
3. **Aislamiento entre espacios con pruebas.** No encontré filtros globales (`HasQueryFilter`): hoy depende de que cada consulta recuerde filtrar. Es el riesgo de datos más serio.
4. **Copias de seguridad y restauración ensayada.**
5. **Observabilidad:** no encontré registros estructurados ni trazas; solo la salud.
6. **Rutas de desarrollo y a medias en la interfaz** (sección 2, ítem 8).
7. **Lo legal de la IA.** Está en manos de los abogados. Si no llega a tiempo, la salida limpia es publicar 1.0 con la IA apagada o con el aviso actual marcado como provisional; esa decisión es tuya (pregunta 7).
8. **Qué hace 1.0 con el cobro** (pregunta 3).

Mejor no publicar sin 1, 2, 3 y 4. Los demás se pueden recortar según tus respuestas.

---

## 4. Versionado

### 4.1 Qué es una versión

Un número que dice qué contiene lo publicado, con tres partes: `MAYOR.MENOR.CORRECCIÓN`, por ejemplo `1.2.3`.

- **Corrección (el último número, 1.0.**1**):** arreglos de errores. No agrega funciones. Se publican rápido.
- **Menor (el del medio, 1.**1**.0):** funciones nuevas que **no rompen** nada de lo anterior. Aquí van las fases.
- **Mayor (el primero, **2**.0.0):** un cambio tan grande que algo de lo anterior deja de funcionar igual. Se usa pocas veces.

### 4.2 Cómo se relacionan las fases con las versiones

| Fase | Versión de producto |
| --- | --- |
| Fase 1 | **1.0.0** (la primera publicación) |
| Fase 2 | **1.1.0**, y si es muy grande se publica por partes: 1.2.0, 1.3.0… |
| Fase 3 | **1.x**, o **2.0.0** si cambia algo de fondo (por ejemplo, el portal de estudiantes cambia cómo se entra o se comparten datos) |

Mi recomendación es que **las fases sean la hoja de ruta y las versiones sean la etiqueta** de lo que ya se publicó. Una fase puede salir en varias versiones menores.

### 4.3 Qué es una rama y una etiqueta (tag) en git

- **Rama:** una línea de trabajo. `main` es la principal.
- **Etiqueta (tag):** una marca fija en el historial que dice «esto es exactamente lo que se publicó como `v1.0.0`». Una etiqueta no se mueve nunca.

### 4.4 Cómo separar lo publicado de lo que se está desarrollando

El esquema más simple para un equipo pequeño:

- `main` es lo que está listo para publicar. No se sube nada a medio terminar.
- El trabajo en curso vive en ramas cortas (`funcion/herramienta-tareas`) que se unen a `main` cuando están completas y con pruebas.
- Cuando `main` tiene todo lo de una versión, se publica y se le pone la etiqueta (`v1.0.0`).
- Las funciones de una fase siguiente que aún no están listas se quedan en sus ramas o apagadas con una configuración, no en `main` a medias.

Por qué este y no otro: con una persona dirigiendo y dos repositorios, un esquema con muchas ramas permanentes crea más desorden del que quita.

### 4.5 Corrección urgente después de publicar

Ejemplo: 1.0.0 está publicado y aparece un error grave, pero `main` ya tiene cosas de 1.1 a medias.

1. Se crea una rama desde la etiqueta publicada: `correccion/1.0` (desde `v1.0.0`).
2. Se arregla solo el error y se prueba.
3. Se publica `v1.0.1` con su etiqueta.
4. El mismo arreglo se une también a `main`, para no perderlo en 1.1.

### 4.6 Cómo se coordinan el frontend y el backend

Son dos repositorios y así deben seguir (los puede versionar cada uno sin estorbarse). La regla para que **«1.0.0» signifique lo mismo en los dos:**

- **El número de versión del producto es el mismo en ambos.** Al publicar, se etiqueta `v1.0.0` en el frontend y `v1.0.0` en el backend, el mismo día.
- **La API ya tiene su propia versión:** las rutas empiezan con `/api/v1`. Mientras estés en 1.x, esa API **no se rompe**: se pueden agregar campos y rutas, pero no cambiar ni quitar los que ya existen. Si algún día hace falta romper algo, nace `/api/v2` y entonces el producto pasa a 2.0.0.
- **Orden de publicación:** primero el backend (con sus migraciones de base de datos, que deben ser compatibles hacia atrás) y después el frontend. Así el frontend nuevo nunca pide algo que el backend aún no tiene.
- **Para saber qué versión corre:** el backend expone su versión en una ruta pública (`/version`) y el frontend la muestra en «Acerca de». Hoy el número está en `0.0.1` en `package.json` y no encontré versión en el backend; hay que ponerlos en `1.0.0` al publicar.

### 4.7 Otras versiones que ya existen y no son la del producto

No se mezclan con el número del producto:

- **`KnowledgeVersion` de la IA** (hoy 1.9.2): versión de la guía que lee la IA de Lenio. Sube cuando cambia el texto de la guía, y el valor del archivo de configuración debe coincidir con el del código (ya nos pasó que no coincidían y la IA respondía con una guía vieja). Puede subir varias veces entre dos versiones de producto.
- **`Ai:Consent:Version`:** versión del texto del consentimiento. Cuando cambia, a las personas se les vuelve a pedir que lo acepten.
- **Versión de la API (`/api/v1`):** explicada arriba.

### 4.8 Primera publicación, paso a paso (propuesta)

1. Cerrar la lista de la sección 3 (o decidir qué se recorta).
2. En ambos repositorios: confirmar que `main` está limpio, con pruebas en verde y sin archivos locales.
3. Poner la versión `1.0.0` en `apps/web/package.json` y en el backend (versión del proyecto y ruta `/version`).
4. Publicar el backend en el entorno de pruebas, aplicar migraciones y probar los flujos principales.
5. Publicar el frontend en pruebas y repetir.
6. Etiquetar `v1.0.0` en el backend y en el frontend.
7. Publicar en producción: backend, luego frontend.
8. Escribir las notas de la versión: qué trae, en dos líneas por tema.
9. Crear la rama `correccion/1.0` solo cuando haga falta la primera corrección.

---

## 5. Decisiones que necesito del dueño

1. **¿Hay fecha objetivo para 1.0?** ¿Y hay un primer cliente o grupo de docentes concreto? Eso define qué recortar de la Fase 1.
2. **¿Dónde se despliega?** (un servidor propio, Azure, AWS u otro) y **¿con qué dominio?** Define Redis, secretos y la forma de publicar.
3. **¿Lenio 1.0 cobra desde el primer día?** Si sí, hay que integrar una pasarela; si no, ¿Lite gratis y School por contrato?
4. **¿Los boletines o informes del periodo son imprescindibles para 1.0,** o basta con exportar el consolidado en PDF o Excel?
5. **¿La comunicación (mensajes y avisos) entra en 1.0 o en 1.1?** Hoy está oculta.
6. **¿1.0 vende School (instituciones) o solo espacios personales?** School hoy no tiene IA y su gestión escolar está a medias.
7. **Si los abogados no terminan a tiempo, ¿1.0 sale con la IA apagada, sale con el aviso actual marcado como provisional, o espera?**
8. **¿Las claves de correo, almacenamiento y sesión ya se rotaron y salieron de los archivos de configuración?** Yo no pude verificarlo. Y: ¿1.0 necesita funcionar bien en el celular, o solo en computador?

---

## 6. Lo que no pude verificar

- Estado de los secretos y de los archivos de configuración del backend (no los leí).
- Cualquier cosa que viva en servidores (Google Cloud, Redis, base de datos, correo).
- Si el módulo de créditos de IA cuenta consumo real en el servidor.
- Cómo reciben los estudiantes las tareas, ya que no hay portal.
- Si la auditoría de rendimiento y de interfaz del 12-dic (`AUDITORIA_FRONTEND.md`) sigue vigente tal cual; hoy existe `error.tsx` en el espacio de trabajo, así que parte pudo corregirse.
- Si el plan de producción del backend (octubre) se ha ejecutado en partes más allá de lo que encontré (git, `.gitignore`, salud, límites de intentos).
