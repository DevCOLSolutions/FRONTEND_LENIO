# Plan: nuevo onboarding de Lenio

Idea central: **primero encuentra tu lugar, después empieza a trabajar.** El onboarding transmite cercanía (Lenio entiende el trabajo docente), orientación (siempre sabes qué puedes hacer) y utilidad (consigues algo valioso rápido). No termina al llegar al dashboard: sigue dentro de Lenio, de forma progresiva.

Regla del proyecto que condiciona todo esto: **nada de datos escritos a mano**. Roles, niveles educativos, áreas y cualquier lista de opciones deben venir del backend. Donde hoy no hay backend, se construye la pantalla y se deja marcada para conectar, o se pide el dato al backend (parte 6).

---

## 1. Recorrido (5 momentos)

| # | Momento | Qué ve la persona | Qué se guarda |
|---|---|---|---|
| 1 | **Bienvenida** | Pantalla limpia: "Bienvenido a Lenio. Tu espacio para organizar, crear y acompañar tus procesos educativos." Botón **Comenzar**. Sin módulos ni explicaciones técnicas. | Nada |
| 2 | **Tu contexto** | Solo lo necesario, de a una pregunta por pantalla: nombre y país, rol (docente, directivo o parte de una institución), nivel educativo, áreas que acompaña. Todo omitible salvo nombre y país. | Perfil + contexto |
| 3 | **Tu espacio de trabajo** | Dos opciones **no excluyentes**: *Mi espacio personal* y *Mi institución* (unirse al de tu colegio). Se puede tener el personal ahora y sumar una institución después. | Espacio(s) |
| 4 | **Configuración académica** | Año escolar, niveles y grados, áreas y asignaturas, grupos. **No se exige todo en el registro**: se completa cuando una función lo necesita. | Configuración del espacio |
| 5 | **Primera experiencia** | Nunca un dashboard vacío. Cuatro acciones concretas con ilustración propia: **Explorar IA de Lenio**, **Organizar mis clases**, **Explorar el repositorio**, **Crear un formato**. | Qué eligió primero |

Principios visuales: pocas palabras, ilustraciones propias de Lenio (ya hay varias en `public/iconos-lenio`: `lenioIa`, `noclass`, `cartuchera`, `planeador`, `formato`, `taller`…), animaciones pequeñas y con sentido, transiciones suaves entre pasos, botones con lenguaje natural ("Empecemos", "Listo, sigamos"), cero formularios largos. Mismo estilo del login (tarjeta, tokens de Lenio, sin bordes, alto fijo entre pasos).

## 2. Onboarding progresivo (dentro de Lenio)

Una tarjeta **"Tu espacio está tomando forma · 3 de 5"** en el inicio del espacio, descartable y siempre reabrible:

- [x] Completar mi perfil
- [x] Configurar mi espacio
- [ ] Crear mi primera clase
- [ ] Explorar IA de Lenio
- [ ] Agregar mi primer recurso

Texto de apoyo: "Puedes completar estos pasos cuando quieras. Tu espacio está listo para comenzar."

**Ayudas contextuales de primera vez** (una sola vez cada una, nunca como tutorial repetido):
- Primera vez en el repositorio: cómo organizar recursos.
- Primera vez en Lenio Lab: cómo crear un formato.
- Primera vez en IA de Lenio: ejemplos de instrucciones.
- Primera vez en Clases: cómo funcionan grupos y estudiantes.

## 3. Modelo de estados (tres conceptos separados)

| Concepto | Qué representa | Nivel | Cómo se sabe |
|---|---|---|---|
| **Registro** | La cuenta existe | Usuario | Ya existe (`isOnboarded`) |
| **Configuración** | El espacio tiene lo necesario para funcionar | **Por espacio** | Año escolar, niveles/áreas, grupos… |
| **Activación** | La persona ya logró usar una función de Lenio | Usuario y por espacio | Eventos: primera clase, primer recurso, primer uso de IA… |

Consecuencia: alguien puede registrarse y explorar sin llenar veinte campos, y un docente puede tener su espacio personal configurado y entrar a una institución que aún necesita configuración académica. **El estado es por espacio**, no global.

Regla de diseño: el servidor calcula el estado (fuente única de verdad); el frontend solo lo muestra. Así no se desincroniza entre dispositivos.

## 4. Qué existe hoy y qué falta

| Pieza | Frontend hoy | Backend hoy | Falta |
|---|---|---|---|
| Bienvenida | No existe | — | Solo frontend |
| Perfil (nombre, país) | Hecho (paso 1) | `POST /auth/complete-onboarding` | — |
| Rol y nivel educativo del usuario | No existe | No hay campos de rol/nivel en el usuario. El espacio sí tiene `EducationalLevel(s)` | Campos de contexto del usuario y catálogos de roles y niveles |
| Áreas que acompaña | Hecho (paso 2) | `GET /curriculum/available-areas`, `POST /curriculum/provision-policies` | — |
| Espacio personal | Se crea al completar el perfil | Existe (`WorkspaceType.Personal`) | — |
| Espacio institucional | No existe en onboarding | Existen `WorkspaceType.Institutional`, invitaciones (`WorkspaceInvitation`) y pruebas institucionales por plan | Cómo se une alguien a su colegio: por invitación, por código o creando uno. **Decisión pendiente** |
| Configuración académica | Existe en Ajustes del espacio (años, niveles) | Existe (años escolares, plantillas) | Un "estado de configuración" por espacio (qué falta) |
| Primera clase | Hecho (paso 3, opcional) | `POST /classes` | — |
| Primera experiencia (4 acciones) | No existe | — | Solo frontend (enlaza a IA, clases, repositorio, Lab) |
| Lista "Tu espacio está tomando forma" | No existe | No existe | Endpoint de estado por espacio con ítems calculados y "descartado" |
| Ayudas de primera vez | No existe | No existe | Marcas "ya la vio" por usuario |

## 5. Fases de trabajo

**Fase 1 — Frontend sobre lo que ya existe** (no depende del backend)
1. Bienvenida + rediseño del recorrido en un solo flujo con transiciones y un paso por pantalla.
2. Paso 3 "Tu espacio": opción *Mi espacio personal* real; *Mi institución* visible pero deshabilitada con aviso hasta definir cómo se une (ver decisión A).
3. **Primera experiencia**: las 4 tarjetas con ilustración, enlazadas a las rutas reales.
4. Tarjeta "Tu espacio está tomando forma" en el inicio, con ítems calculados **solo con datos reales que ya tenemos** (ya hay perfil; hay espacio; clases creadas; recursos del repositorio). "Explorar IA" queda pendiente del backend. Mientras tanto, lo "descartada" y las ayudas "ya vistas" se guardan en el navegador, marcado como provisional.
5. Ayudas de primera vez (repositorio, Lab, IA, clases) con el guardado provisional.

**Fase 2 — Backend (prompt a Gemini al final, según la regla del proyecto)**
- Contexto del usuario: rol, niveles, áreas que acompaña (con catálogos de roles y niveles).
- Estado de onboarding por espacio: `GET /workspaces/{id}/onboarding` con ítems calculados (perfil, configuración, primera clase, primer recurso, primer uso de IA), progreso y `dismissed`; `POST` para descartar o reabrir.
- Eventos de activación (primer uso de IA, etc.) registrados en el servidor.
- Marcas de ayudas vistas por usuario: `GET/PUT /auth/hints`.
- Unirse a una institución (según la decisión A).

**Fase 3 — Conexión y limpieza**
- Cambiar el guardado provisional del navegador por el del servidor.
- Estado de configuración por espacio que dispare "completa esto" justo cuando una función lo necesite.
- Revisar que la tarjeta y las ayudas respeten el estado **por espacio**.

## 6. Decisiones que necesito de ti

- **A. Mi institución:** ¿cómo se une alguien a su colegio? (1) solo por invitación de un administrador, (2) con un código que da la institución, (3) puede crear una institución nueva durante la prueba institucional. Cambia el paso 3 y el backend.
- **B. Rol:** ¿qué roles manejamos? (docente, directivo, coordinador, otro) y si cambian los pasos siguientes según el rol.
- **C. Qué se pregunta en el registro** frente a qué se pide después: mi propuesta es solo nombre, país, rol, nivel y áreas; el año escolar y los grupos se piden al usar clases.
- **D. Ítems de la lista:** ¿te sirven estos cinco o agregamos otros (por ejemplo "invitar a alguien" o "crear un formato")?
- **E. ¿Se puede saltar todo el onboarding?** Mi recomendación: sí, con "Hacerlo después", y la tarjeta del inicio guía el resto.
- **F. Ilustraciones:** ¿usamos las que ya están en `public/iconos-lenio` o hay nuevas?

## 7. Cómo seguimos

Cuando respondas A–F, empiezo la **Fase 1** (frontend). El prompt del backend (Fase 2) lo escribo al final, cuando ya esté definida la parte visual, igual que hicimos con la autenticación.

---

## 8. Decisiones tomadas

- **A. Espacios:** se puede crear el personal y el institucional (este con periodo de prueba). El personal se destaca como camino principal. **A un espacio institucional solo se entra por enlace de invitación generado desde ese espacio**: el onboarding no ofrece "unirme a mi colegio". Quien crea el institucional queda como **propietario**; los demás roles se definen más adelante.
- **B. Rol:** no se pregunta en el registro (los roles de institución se definen después).
- **C. Contexto:** lo importante son las **áreas**. El grado no se pregunta: varía por año y se conoce al crear las clases.
- **D. Lista de progreso:** se mantienen los cinco ítems.
- **E. Saltar el onboarding:** sin respuesta; se aplica la recomendación ("Hacerlo después" y la tarjeta del inicio guía el resto).
- **F. Ilustraciones:** se usan las que ya están en `public/iconos-lenio`.

Prompt para el backend: `docs/prompt-backend-onboarding.md`.
