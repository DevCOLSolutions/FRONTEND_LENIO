import { GridConfig } from "../grid/grid-config"
import { TemplatePage } from "../template-page"

export interface TemplateCanvas {

    page: TemplatePage

    /** `flow`: el contenido fluye en filas y columnas y se reparte solo en páginas. Sin valor es el formato antiguo de cuadrícula. */
    layout?: "flow"

    grid: GridConfig

}