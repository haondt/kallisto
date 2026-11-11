const NAME_REGEX = /^[a-z0-9_-]+$/;

export function isValidIconName(name: string) {
    return NAME_REGEX.test(name);
}
