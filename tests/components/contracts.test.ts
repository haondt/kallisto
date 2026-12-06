import { expect, test } from "bun:test";
import "../../src/components/checkbox-control/checkbox-control.ts";
import "../../src/components/chip/chip.ts";
import "../../src/components/cron-control/cron-control.ts";
import "../../src/components/file-control/file-control.ts";
import "../../src/components/custom-control/custom-control.ts";
import "../../src/components/number-control/number-control.ts";
import "../../src/components/select-control/select-control.ts";
import "../../src/components/text-control/text-control.ts";
import "../../src/components/textarea-control/textarea-control.ts";
import { KallistoFormControl } from "../../src/core/form/control.ts";

const controls = [
    "k-text-control",
    "k-textarea-control",
    "k-checkbox-control",
    "k-file-control",
    "k-custom-control",
    "k-select-control",
    "k-number-control",
    "k-cron-control",
];

test("every control is a form control, and form-associated", () => {
    for (const tag of controls) {
        const element = customElements.get(tag) as unknown as { formAssociated: boolean; prototype: object };
        expect(element.prototype).toBeInstanceOf(KallistoFormControl);
        expect(element.formAssociated).toBe(true);
    }
});

test("a chip is form-associated without being a control", () => {
    const chip = customElements.get("k-chip") as unknown as { formAssociated: boolean; prototype: object };

    expect(chip.formAssociated).toBe(true);
    expect(chip.prototype).not.toBeInstanceOf(KallistoFormControl);
});

test("the base class keeps only the platform's validation members", () => {
    const members = Object.getOwnPropertyNames(KallistoFormControl.prototype);

    for (const name of ["willValidate", "reportValidity", "problems", "reportedProblems", "form"])
        expect(members).toContain(name);
    for (const name of ["validationMessage", "validationMessages", "checkValidity", "setCustomValidity"])
        expect(members).not.toContain(name);
});
