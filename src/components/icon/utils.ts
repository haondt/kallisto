const NAME_REGEX = /^[a-z0-9_-]+$/;

export function isValidIconName(name: string) {
    return NAME_REGEX.test(name);
}

const warned = new Set<string>();

export function warnOnce(message: string) {
    if (warned.has(message)) return;
    warned.add(message);
    console.warn(`k-icon: ${message}`);
}
