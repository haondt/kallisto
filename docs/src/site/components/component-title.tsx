import type { PropsWithChildren } from "@kitajs/html";

/** The title section of a component page: the component's name and tag, then its description. */
export function ComponentTitle({ component, children }: PropsWithChildren<{ component: string }>) {
    const words = component.replaceAll("-", " ");
    const name = words.charAt(0).toUpperCase() + words.slice(1);
    return (
        <k-section variant="title">
            <k-frame slot="label" flex="row-wrap" gap="card" align="center">
                <span>{name}</span>
                <k-code class="fg-text" safe>{`<k-${component}>`}</k-code>
            </k-frame>
            {children}
        </k-section>
    );
}
