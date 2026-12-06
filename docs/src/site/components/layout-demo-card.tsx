import type { PropsWithChildren } from "@kitajs/html";

const STRIPES =
    "background-image:repeating-linear-gradient(135deg,transparent 0 8px,color-mix(in srgb,currentColor 4%,transparent) 8px 16px);";

export function LayoutDemoCard({
    color,
    slot,
    children,
    padding,
    striped,
    fill,
}: PropsWithChildren<{ color?: string; slot?: string; padding?: string; striped?: boolean; fill?: boolean }>) {
    let innerClassStr = "border-radius";
    if (fill) {
        innerClassStr += " flex-grow-1 height-full";
    }
    if (color && color !== "default" && color !== "background-strong") {
        innerClassStr += ` bg-${color}`;
        if (color === "background") {
            innerClassStr += " fg-text";
        } else {
            innerClassStr += " fg-background";
        }
    } else {
        innerClassStr += ` fg-text bg-background-strong`;
    }
    let outerClassStr = "";
    if (fill) {
        outerClassStr += " height-full";
    }
    for (const side of padding ?? "") outerClassStr += ` p${side}-line`;
    return (
        <k-frame class={outerClassStr} slot={slot}>
            <k-frame
                class={innerClassStr}
                style={striped ? STRIPES : undefined}
                padding="line"
                align="center"
                flex="column"
                justify="center"
            >
                {children}
            </k-frame>
        </k-frame>
    );
}
