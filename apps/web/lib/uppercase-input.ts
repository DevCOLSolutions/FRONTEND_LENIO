/** Pasa a mayúsculas lo que se escribe en un campo, sin mandar el cursor al final. */
export function uppercaseInput(input: HTMLInputElement) {
    const { selectionStart, selectionEnd } = input
    input.value = input.value.toUpperCase()
    // Los campos de correo o número no tienen selección y lanzarían un error
    if (selectionStart !== null) input.setSelectionRange(selectionStart, selectionEnd)
    return input.value
}
