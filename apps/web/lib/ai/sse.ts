import type { AiStreamEvent } from "@/types/ai"

/**
 * Lee un flujo `text/event-stream` y entrega un evento por bloque (`event:` + `data:`).
 * Se usa `fetch` y no `EventSource` porque la petición es un POST con sesión.
 */
export async function* readSseEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<AiStreamEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n")

      let boundary: number
      while ((boundary = buffer.indexOf("\n\n")) >= 0) {
        const block = buffer.slice(0, boundary)
        buffer = buffer.slice(boundary + 2)
        const parsed = parseBlock(block)
        if (parsed) yield parsed
      }
    }
    const rest = parseBlock(buffer.trim())
    if (rest) yield rest
  } finally {
    reader.releaseLock()
  }
}

export function parseBlock(block: string): AiStreamEvent | null {
  let event = ""
  const data: string[] = []
  for (const line of block.split("\n")) {
    if (line.startsWith(":")) continue // comentario / latido
    if (line.startsWith("event:")) event = line.slice(6).trim()
    else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""))
  }
  if (!event || data.length === 0) return null
  try {
    return { event, data: JSON.parse(data.join("\n")) } as AiStreamEvent
  } catch {
    return null
  }
}
