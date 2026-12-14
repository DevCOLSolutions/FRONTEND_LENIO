/** Imagen de la galería de Lenio Lab (carpeta fija del repositorio), lista para usarse en cualquier documento. */
export interface GalleryImage {
    /** Id (publicId) del archivo en el repositorio. */
    id: string
    nombre: string
    /** URL firmada para mostrar la miniatura; caduca, por eso los documentos guardan el `id` y no esta URL. */
    src: string
    width: number
    height: number
    creadoEn: string
}
