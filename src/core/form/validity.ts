import { type Message, msg } from "../i18n/index.ts";
import { getLogger } from "../log.ts";

const logger = getLogger("Kallisto");

/** One thing wrong with a control's value: the validity flag it sets, and the message for it. */
export interface Problem {
    flag: keyof ValidityStateFlags;
    message: Message | string;
    /** Set on the problem that is the control's `error`, however that was set. */
    fromErrorProperty?: true;
}

/** A problem with its message already in the page's language. */
export interface LanguageLocalizedProblem extends Problem {
    message: string;
}

export function problem(flag: Problem["flag"], message: Problem["message"]): Problem {
    return { flag, message };
}

export function missingProblem(
    key: "valueMissing" | "valueMissingCheckbox" | "valueMissingFile" | "valueMissingSelect",
) {
    return problem("valueMissing", msg(key));
}

// Something, one @, then something, none of it spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

function isUrl(text: string) {
    try {
        new URL(text);
        return true;
    } catch {
        return false;
    }
}

// A pattern must match the whole value. An invalid one is ignored, and said so once.
const patterns = new Map<string, RegExp | null>();
export function matcher(pattern: string, ignoreCase = false) {
    const key = `${ignoreCase ? "i" : "-"}${pattern}`;
    if (!patterns.has(key)) {
        try {
            patterns.set(key, new RegExp(`^(?:${pattern})$`, ignoreCase ? "iu" : "u"));
        } catch {
            logger.warnOnce(`"${pattern}" is not a valid pattern`);
            patterns.set(key, null);
        }
    }
    return patterns.get(key);
}

export const TEXT_TYPES = {
    text: "text",
    email: "email",
    url: "url",
    tel: "tel",
    password: "password",
    search: "search",
} as const;
export type TextType = (typeof TEXT_TYPES)[keyof typeof TEXT_TYPES];

export interface TextRules {
    required: boolean;
    type?: TextType;
    pattern?: string;
    minlength?: number;
    maxlength?: number;
}

/** Everything wrong with some text, most important first. An empty value is only checked for `required`. */
export function textProblems(value: string, { required, type, pattern, minlength, maxlength }: TextRules): Problem[] {
    if (!value) return required ? [missingProblem("valueMissing")] : [];
    const found: Problem[] = [];
    if (type === "email" && !EMAIL_PATTERN.test(value)) found.push(problem("typeMismatch", msg("typeMismatchEmail")));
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
