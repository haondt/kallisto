import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { property } from "../../core/base/property.ts";
import { type CronSchedule, nextRuns, normalizeCron, parseCron } from "../../core/cron.ts";
import type { ControlNote } from "../../core/events/common.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { missingProblem, type Problem, problem } from "../../core/form/validity.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { KallistoTextBackedControl } from "../text-control/text-backed-control.ts";
import "../section/section.ts";
import "../text-control/text-control.ts";
import { styles } from "./cron-control.styles.ts";
import { K_CRON_CONTROL } from "./cron-control.tag.ts";
import "../status/status.ts";

/**
 * A cron expression. Its note, which a `k-field` shows, is what it means and when it next runs. It takes part in its
 * form (see `KallistoFormControl`) and submits the normalized expression. When the user finishes, the text is normalized: single
 * spaces, aliases like `@daily` written out, and names in capitals.
 *
 * @fires input - on every edit
 * @fires change - when the user finishes, after the text is normalized
 * @csspart input - the text input
 */
@customElement(K_CRON_CONTROL)
export class KCronControl extends KallistoTextBackedControl implements Htmx4FormElement {
    static override styles = styles;

    /** A seconds field in front of the usual five. */
    @property({ type: Boolean }) accessor seconds = false;
    /** An IANA time zone for the next runs, like `America/New_York`. It is the browser's by default. */
    @property() accessor timezone = "";
    /** How many next runs to show. */
    @property({ type: Number }) accessor preview = 0;

    get #result() {
        return this.value.trim() ? parseCron(this.value, { seconds: this.seconds }) : null;
    }

    /** What the expression means, or null if it is empty or isn't one. */
    get schedule(): CronSchedule | null {
        const result = this.#result;
        return result && "schedule" in result ? result.schedule : null;
    }

    /** The next times it runs. */
    nextRuns(count = this.preview, from = new Date()): Date[] {
        const schedule = this.schedule;
        return schedule ? nextRuns(schedule, count, from, this.timezone) : [];
    }

    protected get formValue() {
        return this.schedule?.text ?? "";
    }

    protected check(): Problem[] {
        const result = this.#result;
        if (!result) return this.required ? [missingProblem("valueMissing")] : [];
        return "error" in result ? [problem("badInput", result.error)] : [];
    }

    protected normalizeText() {
        const text = normalizeCron(this.value, { seconds: this.seconds });
        if (text !== null) this.value = text;
    }

    // What the expression means, then the next runs under a heading.
    protected override getNote(): ControlNote | null {
        const schedule = this.schedule;
        if (!schedule) return null;
        const text = t(msg("describeCron", { schedule }));
        if (this.preview <= 0) return text;
        const format = new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: this.seconds ? "medium" : "short",
            timeZone: this.timezone || undefined,
        });
        const label = t(msg("nextRuns"));
        // The field renders this, so its styles can't reach it. The heading and runs take the note's text style.
        const listStyle =
            "--_section-title: currentColor; --_section-font-size: 1em; --_section-font-weight: var(--k-text-font-weight); gap: 0";
        const runs = this.nextRuns().map((run) => format.format(run));
        return {
            key: [text, label, ...runs].join("\n"),
            template: html`${text}<k-section label=${label} indent style=${listStyle}>${runs.map((run) => html`<div>${run}</div>`)}</k-section>`,
        };
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CRON_CONTROL]: KCronControl;
    }
}
