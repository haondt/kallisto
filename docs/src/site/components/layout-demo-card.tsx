import type { PropsWithChildren } from "@kitajs/html";

export function LayoutDemoCard({
    color,
    slot,
    children,
    padding,
}: PropsWithChildren<{ color?: string; slot?: string; padding?: string }>) {
    let innerClassStr = "flex-grow-1 height-full radius ";
    if (color && color !== "default" && color !== "background-strong") {
        innerClassStr += `fg-background bg-${color}`;
    } else {
        innerClassStr += `fg-text bg-background-strong`;
    }
    let outerClassStr = "";
    for (const side of padding ?? "") outerClassStr += ` p${side}-line`;
    return (
        <k-frame class={outerClassStr} slot={slot}>
            <k-frame class={innerClassStr} padding="line" align="center" flex="column" justify="center">
                {children}
            </k-frame>
        </k-frame>
    );
}
