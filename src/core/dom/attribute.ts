/** Sets the attribute to the value while the condition holds, and removes it otherwise. */
export function syncAttribute(element: Element, name: string, value: string, condition: boolean) {
    if (condition) element.setAttribute(name, value);
    else element.removeAttribute(name);
}
