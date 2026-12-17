"use client"

import { memo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@workspace/ui/lib/utils"
import { splitMarkdownBlocks } from "@/lib/ai/markdown-blocks"

const PRIVACY_LINK = "lenio:privacidad-ia"
const ACADEMIC_LINK = "lenio:preferencias-academicas"

/** Enlaces del asistente. `lenio:privacidad-ia` lleva a los ajustes de privacidad y `lenio:preferencias-academicas` a las preferencias académicas del espacio actual; el resto se abre en otra pestaña. */
function AssistantLink({ className, href, ...props }: React.ComponentProps<"a">) {
  const { nanoId } = useParams<{ nanoId?: string }>()
  const linkClass = cn("text-primary underline underline-offset-3 hover:text-primary/80", className)
  if (href === PRIVACY_LINK) {
    return nanoId ? <Link href={`/w/${nanoId}/settings/privacy`} className={linkClass} {...props} /> : <span {...props} />
  }
  if (href === ACADEMIC_LINK) {
    return nanoId ? <Link href={`/w/${nanoId}/settings`} className={linkClass} {...props} /> : <span {...props} />
  }
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass} {...props} />
}

/** Estilos de cada elemento del markdown con los tokens de Lenio (sin HTML crudo: react-markdown no lo interpreta). */
const components: Components = {
  p: ({ className, ...props }) => <p className={cn("leading-relaxed", className)} {...props} />,
  h1: ({ className, ...props }) => <h3 className={cn("mt-1 text-base font-semibold text-foreground", className)} {...props} />,
  h2: ({ className, ...props }) => <h3 className={cn("mt-1 text-base font-semibold text-foreground", className)} {...props} />,
  h3: ({ className, ...props }) => <h4 className={cn("mt-1 text-sm font-semibold text-foreground", className)} {...props} />,
  h4: ({ className, ...props }) => <h4 className={cn("text-sm font-semibold text-foreground", className)} {...props} />,
  strong: ({ className, ...props }) => <strong className={cn("font-semibold text-foreground", className)} {...props} />,
  ul: ({ className, ...props }) => <ul className={cn("list-disc space-y-1 ps-5 marker:text-muted-foreground", className)} {...props} />,
  ol: ({ className, ...props }) => <ol className={cn("list-decimal space-y-1 ps-5 marker:text-muted-foreground", className)} {...props} />,
  blockquote: ({ className, ...props }) => <blockquote className={cn("border-s-2 border-border ps-3 text-muted-foreground", className)} {...props} />,
  hr: () => <hr className="border-border" />,
  a: AssistantLink,
  code: ({ className, ...props }) => <code className={cn("rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]", className)} {...props} />,
  pre: ({ className, ...props }) => (
    <pre className={cn("overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 text-xs [&_code]:bg-transparent [&_code]:p-0", className)} {...props} />
  ),
  table: ({ className, ...props }) => (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className={cn("w-full border-collapse text-left text-sm", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }) => <th className={cn("border-b border-border bg-muted/50 px-3 py-1.5 font-medium text-foreground", className)} {...props} />,
  td: ({ className, ...props }) => <td className={cn("border-b border-border px-3 py-1.5 last:border-b-0", className)} {...props} />,
}

const Block = memo(function Block({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} urlTransform={(url) => (url === PRIVACY_LINK || url === ACADEMIC_LINK ? url : defaultUrlTransform(url))}>
      {children}
    </ReactMarkdown>
  )
})

/** Respuesta del asistente con formato. */
export const AiMarkdown = memo(function AiMarkdown({ children }: { children: string }) {
  const blocks = splitMarkdownBlocks(children)
  return (
    <div className="flex min-w-0 flex-col gap-3 text-sm text-foreground">
      {blocks.map((block, index) => (
        <Block key={index}>{block}</Block>
      ))}
    </div>
  )
})
