import { describe, expect, it } from "vitest"
import { routeLabels } from "./breadcrumbs"

describe("routeLabels", () => {
    it("las rutas de años escolares tienen su nombre en el breadcrumb", () => {
        expect(routeLabels["school-years"]).toBe("Años escolares")
        expect(routeLabels["academic-years"]).toBe("Años escolares")
    })
})
