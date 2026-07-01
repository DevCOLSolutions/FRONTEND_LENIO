import { Inter, Geist_Mono } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@workspace/ui/lib/utils";
import { Metadata } from "next";
import { QueryProvider } from "@/components/providers/query-provider";
import { MswProvider } from "@/components/providers/msw-provider";
import { Toaster } from "sileo";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    template: "%s | Lenio",
    default: "Lenio",
  },
  description: "Espacio de trabajo para la educación.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <MswProvider>
          <QueryProvider>
            <Toaster position="top-center" />
            <ThemeProvider>{children}</ThemeProvider>
          </QueryProvider>
        </MswProvider>
      </body>
    </html>
  )
}
