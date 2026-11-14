import type { PropsWithChildren } from "@kitajs/html";

/** The "Usage" section of a component page: its children are the subsections, one for each use case. */
export function UsageSection({ children }: PropsWithChildren) {
    return (
        <k-section label="Usage" link indent:desktop flex="column" gap="article">
            {children}
        </k-section>
    );
}
