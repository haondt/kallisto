import type { Contender } from "../types";
import { buildHtmlContender } from "./html/build";
import { buildWebAwesomeBundledContender } from "./webawesome/build";
import { buildNextContender } from "./next/build";
import { buildVueContender } from "./vue/build";
import { buildKallistoBundledContender } from "./kallisto/build";

// A contender is measured once it is registered here. `build` writes `dist/<contender>/<scenario>/index.html`
export const CONTENDER_BUILDERS: Partial<Record<Contender, () => Promise<void>>> = {
    "kallisto-bundled": buildKallistoBundledContender,
    "webawesome-bundled": buildWebAwesomeBundledContender,
    vue: buildVueContender,
    next: buildNextContender,
    html: buildHtmlContender,
};
