import type { PropsWithChildren } from "@kitajs/html";

/** The "API" section of a component page: free-form, for what is only read or set from script. */
export function ApiSection({ children }: PropsWithChildren) {
    return (
        <k-section label="API" link indent:desktop flex="column" gap="card">
            {children}
        </k-section>
    );
}
