/**
 * Parte el texto en bloques separados por líneas en blanco, sin cortar los bloques de código.
 * Mientras llega la respuesta solo cambia el último bloque: los anteriores no se vuelven a procesar.
 */
export function splitMarkdownBlocks(text: string): string[] {
  const blocks: string[] = []
  let current: string[] = []
  let inFence = false
  for (const line of text.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
    if (!inFence && line.trim() === "" && current.length > 0) {
      blocks.push(current.join("\n"))
      current = []
      continue
    }
    if (!(line.trim() === "" && current.length === 0)) current.push(line)
  }
  if (current.length > 0) blocks.push(current.join("\n"))
  return blocks
}
