import { getTranslations } from "next-intl/server"
import { externalLinks } from "@/lib/links"
import pkg from "../../package.json"

/** Pie compartido de las pantallas de acceso y de bienvenida: versión, derechos y la empresa. */
export async function AuthFooter() {
  const t = await getTranslations("auth")
  const year = new Date().getFullYear()

  return (
    <p className="text-center text-xs text-muted-foreground">
      Lenio v{pkg.version} · © {year} Todos los derechos reservados · {t("madeBy")}{" "}
      <a href={externalLinks.ceti.website} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
        CETI Team
      </a>
      .
    </p>
  )
}
