# Plan: contexto personal de la IA de Lenio con autorización del usuario

Complementa `plan-ia.md`. Objetivo: que la IA conozca el trabajo del docente (áreas, espacio, clases, currículo) **solo si el usuario lo autorizó**, y que siempre pueda ver y retirar esa autorización.

> No es asesoría legal. Antes de producción, una persona con criterio jurídico debe revisar el texto del aviso y la política de privacidad (Ley 1581 de 2012 y transferencia a servidores fuera de Colombia).

## 1. Punto de partida

Hoy viaja a Gemini, sin autorización explícita: los mensajes del chat, el nombre de pila, el tipo y país del espacio, los códigos de las áreas, el contexto de pantalla (nombre, asignatura y grado de la clase) y los resultados de las herramientas de lectura (clases, agenda, nombres de archivos). Esto se corrige primero.

## 2. Qué se comparte, por niveles

| Nivel | Qué viaja a Gemini | Obligatorio |
|---|---|---|
| **Básico** | Tus mensajes y el historial de la conversación, la guía de Lenio, la fecha y hora actuales. Nada personal. | Sí, para usar la IA |
| **Contexto de mi trabajo** | Nombre de pila, nombres de tus áreas, tipo y nombre del espacio, tu rol y plan, año escolar y periodo actuales, resumen de lo que dictas (grado y asignatura), contexto de la pantalla, y los resultados de las herramientas (clases, agenda, repositorio, currículo). | No |

Nunca viajan datos de estudiantes, en ningún nivel.

Sin el segundo nivel la IA funciona, pero sin herramientas de lectura ni cercanía. Las herramientas de escritura (crear evento) también quedan apagadas, porque necesitan contexto de trabajo.

## 3. Fases

| # | Fase | Quién | Depende de |
|---|---|---|---|
| 1 | **Consentimiento**: guardarlo, exigirlo en el chat, filtrar el contexto según el nivel, vista previa de lo que se envía | Backend (Gemini) | — |
| 2 | **Aviso y pantalla "IA y privacidad"** en el frontend | Frontend (yo) | Fase 1 |
| 3 | **Contexto fijo enriquecido**: nombres de áreas, espacio, rol, plan, año y periodo, resumen de clases | Backend | Fase 1 |
| 4 | **Herramientas de consulta**: `get_curriculum`, `get_workspace_info`, `get_class_details` | Backend | Fase 1 |
| 5 | **IA activada por el espacio** (propietario o administrador) en espacios institucionales. **Ahora va dentro de la fase 1** del backend y de la fase 2 del frontend, porque es requisito para usar la IA ahí | Backend + Frontend | — |
| 6 | **Conocimiento curricular real** (texto de los documentos del Ministerio con cita de la fuente) | Proyecto aparte | Fases 1 a 4 |

Las fases 3 y 4 no se ejecutan hasta que la 1 esté en producción: ningún dato nuevo viaja sin permiso.

## 4. Experiencia del usuario (fase 2)

1. **Primera vez que abre el chat**, y cuando cambia la versión del texto: un diálogo corto, sin glow (no es un asistente).
   - Título: "Antes de empezar".
   - Qué es: IA de Lenio usa Gemini, de Google; tus mensajes viajan a sus servidores.
   - Qué comparte según el nivel; qué nunca comparte (estudiantes).
   - Dos opciones: "Aceptar y usar con el contexto de mi trabajo" (recomendada) y "Aceptar solo lo básico". Y "Ahora no", que cierra el chat sin enviar nada.
   - Enlace a la política de privacidad y a los términos.
2. **Chat sin autorización**: no se envía nada; se muestra el mismo diálogo.
3. **Pantalla "IA y privacidad"** dentro de la cuenta (sección nueva en `account-sections.ts`):
   - Nivel actual con interruptor para cambiarlo.
   - Vista previa: "Esto es lo que IA de Lenio sabe de ti ahora" (texto que devuelve el servidor, no armado en el frontend).
   - "Retirar mi autorización" (efecto inmediato).
   - "Borrar mis conversaciones con la IA" con confirmación.
   - Fecha y versión de lo aceptado.
4. **Retirar el contexto en medio de una conversación**: el siguiente mensaje ya sale sin él; la conversación guardada no se borra salvo que la persona lo pida.

Textos en español, con "IA de Lenio", sin la palabra "sistema". El texto legal vive en un archivo versionado, no escrito en el componente.

## 5. Reglas de diseño

- **El servidor manda.** El frontend solo muestra y pide; el backend decide qué se arma en el prompt según el consentimiento guardado.
- **Mínimo necesario.** Los datos del contexto van compactos y con tope de tamaño; lo grande se pide por herramienta cuando hace falta.
- **Los textos del usuario son datos.** Nombres de clases, de archivos y de espacios van delimitados y saneados; nunca se leen como instrucciones.
- **Trazabilidad sin contenido.** Se registra quién aceptó o retiró, qué nivel y qué versión; nunca el contenido de los mensajes.
- **Versionado.** `Ai:Consent:Version`: si cambia, se vuelve a pedir.
- **Menores y estudiantes**: sin datos de estudiantes en ninguna parte del contexto.

## 6. Decisiones tomadas

1. **Textos legales:** los términos de servicio y la política de privacidad los redactó CETI Team; falta la revisión de un abogado experto. Mientras tanto la versión y los enlaces son configuración (`Ai:Consent:Version`, `TermsUrl`, `PrivacyUrl`) y el aviso oculta los enlaces vacíos. No se sale a producción con la IA abierta sin esa revisión.
2. **Espacios institucionales:** primero activa la IA un propietario o administrador; después cada docente acepta su propio consentimiento. En espacios personales no hay paso de activación.
3. **Retirar la autorización:** las conversaciones se conservan hasta que la persona las borre.
4. **Apellido:** nunca se envía.

## 7. Qué no cubre este plan

- Facturación y límites por plan de la IA (ya existen los créditos).
- Búsqueda en internet (ver la conversación sobre su conveniencia: no por ahora).
- Escritura de documentos completos.
