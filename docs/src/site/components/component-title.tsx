import type { PropsWithChildren } from "@kitajs/html";

/** The name of a component as its page and the component list show it: `menu-hr` is "Menu hr". */
export function getComponentName(component: string) {
    const words = component.replaceAll("-", " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The title section of a component page: the component's name and tag, then its description. */
export function ComponentTitle({ component, children }: PropsWithChildren<{ component: string }>) {
    const name = getComponentName(component);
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
