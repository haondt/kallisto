import { Glob } from "bun";
import { url } from "../../config.ts";

const PAGES_DIR = `${import.meta.dir}/../pages/components`;

/** The path of a component's page, or undefined if it has none. */
function findPagePath(component: string) {
    const [file] = new Glob(`${component}.tsx`).scanSync({ cwd: PAGES_DIR });
    return file && `components/${file.replace(/\.tsx$/, "")}`;
}

/** The tag of a component, linked to the component's page when it has one. */
export function ComponentTag({ component }: { component: string }) {
    const pagePath = findPagePath(component);
    const tag = <k-code safe>{`<k-${component}>`}</k-code>;
    return pagePath ? (
        <a hx-boost="true" href={url(pagePath)}>
            {tag}
        </a>
    ) : (
        tag
    );
}
