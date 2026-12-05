// What the node is drawn inside: the slot it is assigned to, else its parent, else the host of the shadow root it tops.
export function getFlatTreeParent(node: Element): Element | null {
    return node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
}
