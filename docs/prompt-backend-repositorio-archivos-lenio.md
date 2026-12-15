# Prompt para la IA del backend: descargar documentos de Lenio como `.lenio`

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Estamos en desarrollo: no hace falta migrar datos.

## Contexto

Los documentos de Lenio Lab (formatos, guías, talleres y tareas) viven en `DocumentTemplate` (`api/v1/document-templates`). El frontend los muestra en su propia sección, **no** dentro del repositorio de archivos, y tendrán extensión `.lenio`. Un `.lenio` es un **JSON**. Hoy no hay forma de descargarlo.

**No** crees nodos de repositorio para estos documentos ni cambies `NodeType`: el repositorio sigue siendo solo para archivos y carpetas.

## 1. Descargar un documento como `.lenio`

Nueva ruta en `DocumentTemplatesController`: `GET api/v{version}/document-templates/{templateId}/download`.

- Devuelve el archivo directamente (no una URL prefirmada) con `Content-Type: application/json; charset=utf-8` y `Content-Disposition: attachment; filename="<nombre>.lenio"`. El nombre sale del nombre del documento, sin caracteres inválidos para un archivo, y siempre termina en `.lenio` una sola vez. Si el nombre queda vacío, usa `documento.lenio`.
- Contenido: un JSON con un sobre versionado:

```json
{
  "format": "lenio",
  "version": 1,
  "exportedAtUtc": "2026-12-14T15:00:00Z",
  "kind": "format",
  "name": "Rúbrica de lectura",
  "description": "…",
  "category": "…",
  "document": { /* contenido de la versión publicada, o el borrador si no hay publicada */ }
}
```

- `kind` usa la `DocumentKind` del documento: `"format"`, `"guide"`, `"workshop"`, `"task"`.
- `document` es el mismo contenido que ya devuelve la API de documentos (bloques, estilos y lo que corresponda), completo, no una versión reducida. Usa la **versión publicada** y, si no hay, el **borrador**.
- Sin ids internos del workspace ni datos de otras personas: el archivo debe poder importarse algún día en otro workspace. Si algo del contenido está atado al workspace (por ejemplo ids de imágenes de la galería), no lo quites en silencio: déjalo y dímelo en tu informe para decidir qué hacemos.
- Se valida el workspace (`X-Workspace-Id`) y el permiso de lectura del documento, igual que `GET {templateId}`. Un documento de otro workspace responde 404.
- Los documentos archivados también se pueden descargar.

La importación de `.lenio` no se hace todavía; solo deja `format` y `version` pensados para poder hacerla después.

## 2. Tipo en el listado

Confirma que cada elemento de `GET document-templates` ya devuelve su `kind` (`DocumentKind`) y su fecha de última modificación; el frontend los usa para el ícono y el orden. Si falta alguno, agrégalo.

## Pruebas y entrega

- Pruebas: la descarga devuelve JSON válido con el nombre terminado en `.lenio` y `kind` correcto para cada `DocumentKind`; usa la versión publicada y, sin publicada, el borrador; el nombre se limpia y no duplica la extensión; otro workspace recibe 404; un documento archivado se descarga.
- Si cambias el modelo, migración EF y ejecútala (`dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`). Si no cambias el modelo, no hace falta.
- Al terminar, dime: la ruta final, un ejemplo real del JSON, y si el contenido exportado lleva algo atado al workspace.
