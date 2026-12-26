import { expect, test } from "bun:test";
import type { CSSResultGroup } from "lit";
import { BUTTON_SPEC } from "../../src/components/button/button.spec.ts";
import { styles as buttonStyles } from "../../src/components/button/button.styles.ts";
import { styles as chipStyles } from "../../src/components/chip/chip.styles.ts";
import { CHIP_COLORS, CHIP_VARIANTS } from "../../src/components/chip/chip.ts";
import { styles as contentStyles } from "../../src/components/content/content.styles.ts";
import { CONTENT_LAYOUTS } from "../../src/components/content/content.ts";
import { styles as fieldStyles } from "../../src/components/field/field.styles.ts";
import { FRAME_SPEC } from "../../src/components/frame/frame.spec.ts";
import { styles as frameStyles } from "../../src/components/frame/frame.styles.ts";
import { styles as hrStyles } from "../../src/components/hr/hr.styles.ts";
import { HR_SPACINGS } from "../../src/components/hr/hr.ts";
import { styles as sectionStyles } from "../../src/components/section/section.styles.ts";
import { SECTION_COLORS, SECTION_VARIANTS } from "../../src/components/section/section.ts";
import { styles as tableStyles } from "../../src/components/table/table.styles.ts";
import { TABLE_ALIGNS, TABLE_VARIANTS } from "../../src/components/table/table.ts";
import { styles as tabsStyles } from "../../src/components/tabs/tabs.styles.ts";
import { COLORS } from "../../src/core/colors.ts";
import { MAX_WIDTHS, WRAPS } from "../../src/core/layout.ts";

// Every value an attribute accepts has a style rule. Defaults styled by the base rules are left out.
function text(group: CSSResultGroup): string {
    return Array.isArray(group) ? group.map(text).join("\n") : "cssText" in group ? group.cssText : "";
}

const cases: [string, CSSResultGroup, string, readonly string[]][] = [
    ["k-button", buttonStyles, "variant", BUTTON_SPEC.attributes.variant.values],
    ["k-button", buttonStyles, "color", Object.values(COLORS)],
    ["k-hr", hrStyles, "color", Object.values(COLORS)],
    ["k-chip", chipStyles, "variant", Object.values(CHIP_VARIANTS).filter((v) => v !== "default")],
    ["k-chip", chipStyles, "color", Object.values(CHIP_COLORS)],
    ["k-content", contentStyles, "layout", Object.values(CONTENT_LAYOUTS).filter((v) => v !== "top")],
    ["k-content", contentStyles, "maxwidth", Object.values(MAX_WIDTHS)],
    ["k-table", tableStyles, "maxwidth", Object.values(MAX_WIDTHS)],
    ["k-table", tableStyles, "align", Object.values(TABLE_ALIGNS)],
    ["k-table", tableStyles, "variant", Object.values(TABLE_VARIANTS).filter((v) => v !== "table")],
    ["k-field", fieldStyles, "maxwidth", Object.values(MAX_WIDTHS)],
    ["k-frame", frameStyles, "template", FRAME_SPEC.attributes.template.values],
    ["k-frame", frameStyles, "flex", FRAME_SPEC.attributes.flex.values],
    ["k-frame", frameStyles, "grid", FRAME_SPEC.attributes.grid.values],
    ["k-frame", frameStyles, "justify", FRAME_SPEC.attributes.justify.values],
    ["k-frame", frameStyles, "align", FRAME_SPEC.attributes.align.values],
    ["k-frame", frameStyles, "gap", FRAME_SPEC.attributes.gap.values],
    ["k-frame", frameStyles, "padding", FRAME_SPEC.attributes.padding.values],
    ["k-frame", frameStyles, "spacing", FRAME_SPEC.attributes.spacing.values],
    ["k-frame", frameStyles, "border", FRAME_SPEC.attributes.border.values],
    ["k-frame", frameStyles, "radius", FRAME_SPEC.attributes.radius.values],
    ["k-hr", hrStyles, "spacing", Object.values(HR_SPACINGS)],
    ["k-hr", hrStyles, "maxwidth", Object.values(MAX_WIDTHS)],
    ["k-tabs", tabsStyles, "wrap", Object.values(WRAPS).filter((w) => w !== "nowrap")],
    ["k-section", sectionStyles, "color", Object.values(SECTION_COLORS)],
    ["k-section", sectionStyles, "variant", Object.values(SECTION_VARIANTS).filter((v) => v === "title")],
];

for (const [tag, styles, attribute, values] of cases) {
    test(`${tag} styles every ${attribute}`, () => {
        const css = text(styles);
        const missing = values.filter((v) => !css.includes(`[${attribute}="${v}"]`));
        expect(missing).toEqual([]);
    });
}
