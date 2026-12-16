import { describe, expect, it } from "vitest"
import { parseBlock, readSseEvents } from "./sse"

function streamOf(chunks: string[]) {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(encoder.encode(c))
      controller.close()
    },
  })
}

describe("parseBlock", () => {
  it("lee evento y datos", () => {
    expect(parseBlock('event: delta\ndata: {"text":"Hola"}')).toEqual({ event: "delta", data: { text: "Hola" } })
  })
  it("ignora comentarios y bloques sin datos o con JSON roto", () => {
    expect(parseBlock(": latido")).toBeNull()
    expect(parseBlock("event: delta")).toBeNull()
    expect(parseBlock("event: delta\ndata: {roto")).toBeNull()
  })
})

describe("readSseEvents", () => {
  it("une fragmentos partidos a mitad de bloque y soporta CRLF", async () => {
    const stream = streamOf(['event: start\r\ndata: {"conversationId":"c1","messageId":"m1"}\r\n\r\nevent: del', 'ta\ndata: {"text":"Ho', 'la"}\n\n'])
    const events = []
    for await (const e of readSseEvents(stream)) events.push(e)
    expect(events).toEqual([
      { event: "start", data: { conversationId: "c1", messageId: "m1" } },
      { event: "delta", data: { text: "Hola" } },
    ])
  })
  it("entrega el último bloque aunque no termine con línea en blanco", async () => {
    const events = []
    for await (const e of readSseEvents(streamOf(['event: done\ndata: {"conversationId":"c","messageId":"m"}']))) events.push(e)
    expect(events).toHaveLength(1)
  })
})
