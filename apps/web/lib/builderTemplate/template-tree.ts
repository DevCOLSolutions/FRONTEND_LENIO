// lib/builderTemplate/template-tree.ts
import { TemplateNode } from "@/types/builderTemplate/template-node"

export function encontrarNodo(root: TemplateNode, id: string): TemplateNode | null {
    if (root.id === id) return root
    if (root.type === "section") {
        for (const child of root.children) {
            const found = encontrarNodo(child, id)
            if (found) return found
        }
    }
    return null
}

export function encontrarPadre(root: TemplateNode, id: string): TemplateNode | null {
    if (root.type === "section") {
        for (const child of root.children) {
            if (child.id === id) return root
            const found = encontrarPadre(child, id)
            if (found) return found
        }
    }
    return null
}

// Reemplaza un nodo por id, devolviendo un árbol nuevo (inmutable)
export function actualizarNodo(
    root: TemplateNode,
    id: string,
    updater: (node: TemplateNode) => TemplateNode
): TemplateNode {
    if (root.id === id) return updater(root)
    if (root.type === "section") {
        return {
            ...root,
            children: root.children.map((child) => actualizarNodo(child, id, updater)),
        }
    }
    return root
}

// Elimina un nodo por id, devolviendo un árbol nuevo
export function eliminarNodo(root: TemplateNode, id: string): TemplateNode {
    if (root.type !== "section") return root
    return {
        ...root,
        children: root.children
            .filter((child) => child.id !== id)
            .map((child) => eliminarNodo(child, id)),
    }
}

// Inserta un nodo como hijo de un contenedor, en una posición opcional
export function insertarNodo(
    root: TemplateNode,
    parentId: string,
    nuevoNodo: TemplateNode,
    index?: number
): TemplateNode {
    if (root.id === parentId && root.type === "section") {
        const children = [...root.children]
        const pos = index ?? children.length
        children.splice(pos, 0, nuevoNodo)
        return { ...root, children }
    }
    if (root.type === "section") {
        return {
            ...root,
            children: root.children.map((child) => insertarNodo(child, parentId, nuevoNodo, index)),
        }
    }
    return root
}