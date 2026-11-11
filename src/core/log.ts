/** A console logger for `name`. It prints as `[name] key: key2: message`. */
export function getLogger(name: string) {
    const loggedWarnings = new Set<string>();
    return {
        /** Warns once per distinct message and set of `keys`, whatever order the keys are in. */
        warnOnce(message: string, keys: string[] = []) {
            const warningKey = JSON.stringify([message, [...keys].sort()]);
            if (loggedWarnings.has(warningKey)) return;
            loggedWarnings.add(warningKey);
            console.warn(`[${name}] ${[...keys, message].join(": ")}`);
        },
    };
}
