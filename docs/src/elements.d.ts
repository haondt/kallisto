// The Kallisto elements in JSX: any `k-*` tag, with any attribute (they are documented on each component).
interface KallistoElement extends JSX.HtmlTag {
    [attribute: string]: unknown;
}

declare namespace JSX {
    interface IntrinsicElements {
        [tag: `k-${string}`]: KallistoElement;
    }
}
