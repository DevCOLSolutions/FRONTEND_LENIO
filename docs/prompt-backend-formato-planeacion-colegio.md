# Backend: cargar un formato de planeación en la base de datos

## Qué hacer
Crear en la base de datos **local** un documento con el contenido de
`C:\Users\cetit\Desktop\Lenio\frontend\docs\formatos\planeacion-colegio-calzan.json`.

Ese archivo es el cuerpo de `POST /api/v1/document-templates` (`CreateDocumentTemplateRequest`). Crearlo por el
mismo camino que ese endpoint (o su comando), no con SQL a mano, para que queden la primera versión y el nodo del
repositorio.

## Dónde
En el espacio de trabajo `etmab8gutniu`, a nombre de su propietario, en la raíz del repositorio.

## Cómo se comprueba
- `GET /api/v1/document-templates` lo devuelve con `kind` «Formato» y sin archivar.
- El contenido guardado es idéntico al del archivo.

No agregar código al producto ni datos semilla: es una carga única.
