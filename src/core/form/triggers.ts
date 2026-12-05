import { splitTokens } from "../string.ts";

export type Trigger = "blur" | "focus" | "input";

/**
 * Given a list of space-seperated `trigger` or `state:trigger` items (e.g. "valid:blur focus invalid:input"), returns whether
 * or not the attached callback should be firing.
 *
 * States can be `invalid` or `valid`.
 */
export function validationTriggerMatches(list: string, trigger: Trigger, hasReportedProblems: boolean) {
    return splitTokens(list).some((token) => {
        const [state, name] = token.includes(":") ? token.split(":") : [undefined, token];
        return name === trigger && (state === undefined || state === (hasReportedProblems ? "invalid" : "valid"));
    });
}
