/** Sets the attribute to the value while the condition holds, and removes it otherwise. */
export function syncAttribute(element: Element, name: string, value: string, condition: boolean) {
    if (condition) element.setAttribute(name, value);
    else element.removeAttribute(name);
}

/** Sets the attribute unless the element already has it, such as from the page's markup. */
export function setDefaultAttribute(element: Element, name: string, value: string) {
    if (!element.hasAttribute(name)) element.setAttribute(name, value);
}
