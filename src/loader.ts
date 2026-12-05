const script = document.currentScript as HTMLScriptElement;
const source = new URL(script.dataset.kSrc ?? "kallisto.min.js", script.dataset.kSrc ? document.baseURI : script.src)
    .href;
const type = script.dataset.kType ?? (script.dataset.kSrc ? "module" : "classic");

requestAnimationFrame(() =>
    setTimeout(() => {
        if (type === "module") import(source);
        else {
            const element = document.createElement("script");
            element.src = source;
            document.head.append(element);
        }
    }, 0),
);
