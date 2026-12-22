import { Inter, Geist_Mono } from "next/font/google"
import "./global.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@workspace/ui/lib/utils";
import { Metadata } from "next";
import { QueryProvider } from "@/components/providers/query-provider";
import { MswProvider } from "@/components/providers/msw-provider";
import { Toaster } from "sileo";
import { AlertViewport } from "@/components/application/alerts/alert-viewport";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale, getTranslations } from 'next-intl/server';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")

  return {
    title: {
      template: "%s | Lenio",
      default: "Lenio",
    },
    description: t("description"),
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <MswProvider>
            <QueryProvider>
              <Toaster
                position="top-center"
                options={{
                  duration: 8000,
                  fill: "black",
                  styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                  },
                }}
              />
              <ThemeProvider>{children}</ThemeProvider>
              <AlertViewport />
            </QueryProvider>
          </MswProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
