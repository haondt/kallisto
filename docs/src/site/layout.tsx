import type { PropsWithChildren } from "@kitajs/html";
import { url } from "../config.ts";
import { Page } from "./page.tsx";

function Item({ href, current, children }: PropsWithChildren<{ href: string; current: string }>) {
    return (
        <k-sidebar-item active={href === current}>
            <a href={href}>{children}</a>
        </k-sidebar-item>
    );
}

export function Layout({ title, path, children }: PropsWithChildren<{ title: string; path: string }>) {
    return (
        <Page title={title}>
            <k-content layout="stretch" maxwidth="l">
                <k-page>
                    <k-site-header slot="header">
                        <img slot="brand" src={url("logo.svg")} alt="Kallisto" height="32" />
                    </k-site-header>
                    <k-sidebar
                        slot="sidebar"
                        variant="seamless"
                        hx-swap:inherited="outerMorph"
                        hx-boost:inherited="true"
                        hx-select:inherited="#content"
                        hx-target:inherited="#content"
                        spaced
                    >
                        <k-sidebar-section label="About">
                            <Item href="/about/overview" current={path}>
                                Overview
                            </Item>
                            <Item href="/about/providing-icons" current={path}>
                                Providing icons
                            </Item>
                            <Item href="/about/selecting-elements" current={path}>
                                Selecting elements
                            </Item>
                        </k-sidebar-section>
                        <k-sidebar-section label="Kallisto × htmx">
                            <Item href="/htmx/navigation" current={path}>
                                Navigation
                            </Item>
                        </k-sidebar-section>
                        <k-sidebar-hr />
                        <k-sidebar-section label="Elements">
                            <Item href="/elements/a" current={path}>
                                A
                            </Item>
                            <Item href="/elements/button" current={path}>
                                Button
                            </Item>
                        </k-sidebar-section>
                        <k-sidebar-section label="Overlays">
                            <Item href="/overlays/menu" current={path}>
                                Menu
                            </Item>
                            <Item href="/overlays/menu-hr" current={path}>
                                Menu hr
                            </Item>
                            <Item href="/overlays/menu-item" current={path}>
                                Menu item
                            </Item>
                            <Item href="/overlays/popover" current={path}>
                                Popover
                            </Item>
                            <Item href="/overlays/tooltip" current={path}>
                                Tooltip
                            </Item>
                        </k-sidebar-section>
                        <k-sidebar-section label="Components">
                            <Item href="/components/icon" current={path}>
                                Icon
                            </Item>
                        </k-sidebar-section>
                    </k-sidebar>
                    <k-content maxwidth="full">
                        <k-frame id="content" flex="column" spacing="article">
                            {children}
                        </k-frame>
                    </k-content>
                </k-page>
            </k-content>
        </Page>
    );
}
