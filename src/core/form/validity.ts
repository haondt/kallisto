import { type Message, msg } from "../i18n/index.ts";

/** One thing wrong with a control's value: the validity flag it sets, and the message for it. */
export interface Problem {
    flag: keyof ValidityStateFlags;
    message: Message | string;
}

export const problem = (flag: Problem["flag"], message: Problem["message"]): Problem => ({ flag, message });

export const missing = (key: "valueMissing" | "valueMissingCheckbox" | "valueMissingFile" | "valueMissingSelect") =>
    problem("valueMissing", msg(key));

// Something, one @, then something, none of it spaces.
const email = /^[^\s@]+@[^\s@]+$/;

const isUrl = (text: string) => {
    try {
        new URL(text);
        return true;
    } catch {
        return false;
    }
};

// A pattern must match the whole value. An invalid one is ignored, and said so once.
const patterns = new Map<string, RegExp | null>();
const matcher = (pattern: string) => {
    if (!patterns.has(pattern)) {
        try {
            patterns.set(pattern, new RegExp(`^(?:${pattern})$`, "u"));
        } catch {
            console.warn(`Kallisto: "${pattern}" is not a valid pattern`);
            patterns.set(pattern, null);
        }
    }
    return patterns.get(pattern);
};

export const textTypes = ["text", "email", "url", "tel", "password", "search"] as const;
export type TextType = (typeof textTypes)[number];

export interface TextRules {
    required: boolean;
    type?: TextType;
    pattern?: string;
    minlength?: number;
    maxlength?: number;
}

/** Everything wrong with some text, most important first. An empty value is only checked for `required`. */
export function textProblems(value: string, { required, type, pattern, minlength, maxlength }: TextRules): Problem[] {
    if (!value) return required ? [missing("valueMissing")] : [];
    const found: Problem[] = [];
    if (type === "email" && !email.test(value)) found.push(problem("typeMismatch", msg("typeMismatchEmail")));
    if (type === "url" && !isUrl(value)) found.push(problem("typeMismatch", msg("typeMismatchUrl")));
    if (pattern && matcher(pattern)?.test(value) === false)
        found.push(problem("patternMismatch", msg("patternMismatch")));
    if (minlength !== undefined && value.length < minlength) {
        found.push(problem("tooShort", msg("tooShort", { min: minlength })));
    }
    if (maxlength !== undefined && value.length > maxlength) {
        found.push(problem("tooLong", msg("tooLong", { max: maxlength })));
    }
    return found;
}
