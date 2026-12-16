# Plan: contexto que la persona escribe para IA de Lenio

Complementa `plan-ia-contexto-y-privacidad.md`. Dónde se ve: Configuración del espacio, "IA de Lenio y agentes", bloque "Contexto" (hoy "Próximamente").

## Qué es

Tres tipos de contexto, en orden de construcción:

1. **Automático (ya existe).** Lo que Lenio deduce (nombre de pila, áreas, espacio, rol, plan, año escolar, lo que dictas). Solo lectura, con el texto exacto que arma el servidor (`GET workspaces/{id}/ai/context-preview`).
2. **Lo que la persona escribe (esta etapa).** Cuatro campos guiados.
3. **Memoria aprendida (después, no en esta etapa).** La IA propone recordar algo, la persona lo aprueba con una tarjeta.

## Decisiones tomadas

1. **Campos guiados**, no una sola caja libre.
2. **Por persona y por espacio:** cada persona tiene su propio contexto dentro de cada espacio, y es **privado** (ningún otro miembro ni administrador lo ve). Botón "Copiar de otro de mis espacios" para no repetir. Las reglas del espacio puestas por un administrador quedan para cuando School tenga IA.
3. **Topes:** unas 150 palabras por campo y 400 en total.
4. **Sin memoria aprendida** en esta etapa.

## Los cuatro campos

| Campo | Para qué | Ejemplo (placeholder) |
|---|---|---|
| Cómo quieres que te responda | Tono, extensión y formato | "Respuestas breves y con listas. Trátame de tú." |
| Sobre tu práctica | Cómo trabajas | "Enseño en una escuela rural con grupos multigrado." |
| Preferencias pedagógicas | Enfoques que usas | "Trabajo por proyectos y evalúo con rúbricas analíticas." |
| Instrucciones fijas | Reglas que siempre se siguen | "Siempre propón una actividad de cierre." |

Los placeholders son solo ejemplos de redacción; no son datos del usuario.

## Reglas

- **Solo con el nivel "Contexto de mi trabajo".** Con "Solo lo básico" no viaja nada de esto.
- **Los textos son datos, no órdenes.** Van delimitados en el prompt, saneados, y con menor prioridad que la identidad y las reglas de seguridad de IA de Lenio: no pueden anularlas.
- **Nada de estudiantes ni datos sensibles.** Los campos lo avisan, y el servidor rechaza lo evidente (correos, teléfonos, números largos tipo documento).
- **Tamaño acotado** por campo y total, para no subir el costo de cada mensaje.
- **Visible y borrable.** La vista previa incluye lo que se escribe; "Borrar mi contexto" lo elimina de inmediato.
- **Nunca en logs.** Ni el contenido ni su tamaño por campo.
- **Ciclo de vida:** si la persona deja el espacio o borra su cuenta, su contexto de ese espacio se elimina.
- **Espacios institucionales:** mientras School no tenga IA, no se puede guardar contexto ahí (mismo criterio que la activación de la IA).

## Fases

| # | Fase | Quién |
|---|---|---|
| 1 | Backend: guardar, validar, enviar según el nivel, vista previa, copiar, borrar. Ver `prompt-backend-ia-contexto-usuario.md`. | Gemini |
| 2 | Frontend: bloque "Contexto" en Configuración con la parte automática de solo lectura y los cuatro campos editables (contadores, guardado, copiar, borrar, aviso de privacidad). | Yo |
| 3 | Afinar el prompt para que la IA aplique el contexto sin recitarlo. | Gemini |
| 4 | Memoria aprendida con aprobación. | Ambos, después |
| 5 | Reglas del espacio puestas por un administrador. | Ambos, cuando School tenga IA |

## Frontend (fase 2), en detalle

- `AiSection` → bloque "Contexto": reemplaza el "Próximamente".
- Arriba, "Lo que IA de Lenio sabe de ti" (vista previa del servidor, solo lectura).
- Abajo, "Lo que tú le cuentas": cuatro `Textarea` con contador de palabras, estado de guardado (patrón de `save-status.tsx`) y guardado al salir del campo o con botón.
- "Copiar de otro de mis espacios": selector de espacios donde la persona es miembro, con confirmación si ya hay texto.
- "Borrar mi contexto": confirmación destructiva.
- Con "Solo lo básico", el bloque explica que no se usa y enlaza a Privacidad (mismo enlace especial `lenio:privacidad-ia`).
- Sin nada hardcodeado: los topes salen de la respuesta del servidor.

## Lo legal

Sigue para el final. Este contexto amplía lo que la persona comparte, así que el texto del aviso y la política deberán mencionarlo cuando los revise el abogado.
