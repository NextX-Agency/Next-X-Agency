/** Ref for a confirmation that replaces a longer form: without it the message lands above the screen. */
export function showResult(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'center' })
}
