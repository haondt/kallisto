// The Kallisto elements in JSX: any `k-*` tag, with any attribute (they are documented on each component).
interface KallistoElement extends JSX.HtmlTag {
    [attribute: string]: unknown;
}

declare namespace JSX {
    interface IntrinsicElements {
        [tag: `k-${string}`]: KallistoElement;
    }

    // Inline handlers that `@kitajs/html` has no types for. The demos use them as plain attributes.
    interface HtmlTag {
        onpointerenter?: undefined | string;
        onpointerleave?: undefined | string;
    }

    interface HtmlFormTag {
        onreset?: undefined | string;
    }
}
