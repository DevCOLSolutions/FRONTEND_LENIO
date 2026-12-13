import fs from "node:fs"
import path from "node:path"
import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const monorepoRoot = fs.existsSync(path.resolve(process.cwd(), "pnpm-workspace.yaml"))
  ? process.cwd()
  : path.resolve(process.cwd(), "../..")

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  turbopack: {
    root: monorepoRoot,
  },
  experimental: {
    // Desactiva la caché en disco de Turbopack en desarrollo (habilitada por defecto desde Next.js 16.1).
    // Evita corrupción de SST en Windows que omitía subrutas dinámicas bajo /w/[nanoId]/* produciendo 404 al iniciar.
    turbopackFileSystemCacheForDev: false,
  },
  async redirects() {
    return [
      {
        source: "/w/:nanoId/academic",
        destination: "/w/:nanoId/academic/institution",
        permanent: false,
      },
      {
        source: "/w/:nanoId/mensajes",
        destination: "/w/:nanoId/inbox",
        permanent: false,
      },
      {
        source: "/w/:nanoId/constructor",
        destination: "/w/:nanoId/forms",
        permanent: false,
      },
      {
        source: "/w/:nanoId/repository/favs",
        destination: "/w/:nanoId/repository/favorites",
        permanent: false,
      },
      {
        source: "/w/:nanoId/academic/temporality",
        destination: "/w/:nanoId/academic/academic-years",
        permanent: false,
      },
    ]
  },
}

export default withNextIntl(nextConfig)