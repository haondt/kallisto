import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register();

// happy-dom has no ElementInternals. This stand-in records the form value (`formValue`) and states, and finds the form by
// ancestry; FormData won't see it, so check real submission in a browser.
if (!("attachInternals" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "attachInternals", {
        value(this: HTMLElement) {
            const host = this;
            const none = {
                badInput: false,
                customError: false,
                patternMismatch: false,
                rangeOverflow: false,
                rangeUnderflow: false,
                stepMismatch: false,
                tooLong: false,
                tooShort: false,
                typeMismatch: false,
                valueMissing: false,
            };
            let validity = { ...none, valid: true } as ValidityState;
            let validationMessage = "";
            const internals = {
                // Read by tests, as `host.internals`; the real one is private to the element.
                states: new Set<string>(),
                formValue: null as unknown,
                setFormValue(value: unknown) {
                    this.formValue = value;
                },
                get form() {
                    return host.closest("form");
                },
                get validity() {
                    return validity;
                },
                get validationMessage() {
                    return validationMessage;
                },
                willValidate: true,
                setValidity(flags: Partial<ValidityState> = {}, message = "") {
                    validity = { ...none, ...flags, valid: !Object.values(flags).some(Boolean) } as ValidityState;
                    validationMessage = message;
                },
                checkValidity: () => validity.valid,
                reportValidity: () => validity.valid,
            };
            (host as HTMLElement & { internals?: unknown }).internals = internals;
            return internals;
        },
    });
}

// A failed assertion prints the elements it compares, and happy-dom's reach megabytes: the document, every ancestor and every listener.
function describeNode(this: Node) {
    return `<${(this as Element).localName ?? this.nodeName}>`;
}
for (const prototype of [Node.prototype, EventTarget.prototype]) {
    Object.defineProperty(prototype, Symbol.for("nodejs.util.inspect.custom"), {
        value: describeNode,
        configurable: true,
    });
}
