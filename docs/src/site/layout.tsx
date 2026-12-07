import type { PropsWithChildren } from "@kitajs/html";
import { url } from "../config.ts";
import { Page } from "./page.tsx";

function Item({ href, current, children }: PropsWithChildren<{ href: string; current: string }>) {
    return (
        <k-sidebar-item active={href === current}>
            <a href={url(href)}>{children}</a>
        </k-sidebar-item>
    );
}

interface NavigationItem {
    href: string;
    text: string;
}

/** A labeled group of items inside a group. */
interface NavigationSubsection {
    label: string;
    items: (NavigationItem | NavigationItem[])[];
}

interface NavigationGroup {
    label: string;
    dividerBefore?: boolean;
    entries: (NavigationItem | NavigationItem[] | NavigationSubsection)[];
}

function isSubsection(entry: NavigationGroup["entries"][number]): entry is NavigationSubsection {
    return "items" in entry;
}

function hrefsOf(entry: NavigationGroup["entries"][number]): string[] {
    if (Array.isArray(entry)) return entry.map((item) => item.href);
    return isSubsection(entry) ? entry.items.flatMap(hrefsOf) : [entry.href];
}

function renderEntry(entry: NavigationItem | NavigationItem[], path: string) {
    if (!Array.isArray(entry)) {
        return (
            <Item href={entry.href} current={path}>
                {entry.text}
            </Item>
        );
    }
    return (
        <k-sidebar-section>
            {entry.map((item) => (
                <Item href={item.href} current={path}>
                    {item.text}
                </Item>
            ))}
        </k-sidebar-section>
    );
}

const NAVIGATION: NavigationGroup[] = [
    {
        label: "About",
        entries: [
            { href: "/about/overview", text: "Overview" },
            { href: "/about/installation", text: "Installation" },
            { href: "/about/playground", text: "Playground" },
            { href: "/about/performance", text: "Performance" },
            { href: "/about/release-notes", text: "Release notes" },
        ],
    },
    {
        label: "Configuration",
        entries: [
            { href: "/configuration/providing-icons", text: "Providing icons" },
            { href: "/configuration/internationalization", text: "Internationalization" },
        ],
    },
    {
        label: "Concepts",
        entries: [
            { href: "/concepts/events", text: "Events" },
            { href: "/concepts/lite-components", text: "Lite components" },
            { href: "/concepts/passive-components", text: "Passive components" },
            { href: "/concepts/selecting-elements", text: "Selecting elements" },
        ],
    },
    {
        label: "Styling",
        entries: [
            { href: "/styling/breakpoints", text: "Breakpoints" },
            { href: "/styling/fonts", text: "Fonts" },
            { href: "/styling/stylesheets", text: "Stylesheets" },
            { href: "/styling/themes", text: "Themes" },
        ],
    },
    {
        label: "Composition",
        entries: [{ href: "/composition/layering", text: "Layering" }],
    },
    {
        label: "Kallisto × htmx",
        entries: [
            { href: "/htmx/overview", text: "Overview" },
            { href: "/htmx/navigation", text: "Navigation" },
            { href: "/htmx/morph-swaps", text: "Morph swaps" },
        ],
    },
    {
        label: "Helpers",
        entries: [
            { href: "/helpers/loader", text: "Loader" },
            { href: "/helpers/utilities", text: "Utilities" },
            [
                { href: "/helpers/prose", text: "Prose" },
                { href: "/helpers/blend", text: "Blend" },
            ],
        ],
    },
    {
        label: "Proxies",
        dividerBefore: true,
        entries: [
            { href: "/proxies/a", text: "A" },
            { href: "/proxies/button", text: "Button" },
        ],
    },
    {
        label: "Overlays",
        entries: [
            {
                label: "Menus",
                items: [
                    { href: "/overlays/context-menu", text: "Context menu" },
                    { href: "/overlays/menu", text: "Menu" },
                    [
                        { href: "/overlays/menu-hr", text: "Menu hr" },
                        { href: "/overlays/menu-item", text: "Menu item" },
                    ],
                    { href: "/overlays/popover", text: "Popover" },
                    { href: "/overlays/tooltip", text: "Tooltip" },
                ],
            },
            {
                label: "Modals",
                items: [{ href: "/overlays/dialog", text: "Dialog" }],
            },
        ],
    },
    {
        label: "Forms",
        entries: [
            {
                label: "Controls",
                items: [{ href: "/forms/text-control", text: "Text control" }],
            },
        ],
    },
    {
        label: "Layout",
        entries: [
            { href: "/layout/device", text: "Device" },
            { href: "/layout/frame", text: "Frame" },
            { href: "/layout/page", text: "Page" },
            { href: "/layout/section", text: "Section" },
            { href: "/layout/tabbed-layout", text: "Tabbed layout" },
        ],
    },
    {
        label: "Components",
        entries: [
            { href: "/components/card", text: "Card" },
            { href: "/components/icon", text: "Icon" },
            { href: "/components/menu-button", text: "Menu button" },
            { href: "/components/skeleton-card", text: "Skeleton card" },
            { href: "/components/spinner", text: "Spinner" },
            { href: "/components/status", text: "Status" },
            { href: "/components/tabs", text: "Tabs" },
            [{ href: "/components/tab", text: "Tab" }],
        ],
    },
];

export function Layout({
    title,
    path,
    children,
    fill,
}: PropsWithChildren<{ title: string; path: string; fill?: boolean }>) {
    return (
        <Page title={title}>
            <k-content layout="document" maxwidth="l">
                <k-page variant="seamless:sidebar">
                    <k-site-header slot="header">
                        <a slot="brand" href={url("/")} hx-boost>
                            <img src={url("logo.svg")} alt="Kallisto" height="32" />
                        </a>
                    </k-site-header>
                    <k-sidebar
                        slot="sidebar"
                        hx-swap:inherited="outerMorph"
                        hx-boost:inherited="true"
                        hx-select:inherited="#content"
                        hx-target:inherited="#content"
                        gap="card"
                    >
                        {NAVIGATION.map((group) => (
                            <>
                                {group.dividerBefore ? <k-sidebar-hr /> : null}
                                <k-sidebar-section
                                    label={group.label}
                                    collapsible
                                    collapsed={!group.entries.some((entry) => hrefsOf(entry).includes(path))}
                                >
                                    {group.entries.map((entry) =>
                                        isSubsection(entry) ? (
                                            <k-sidebar-section label={entry.label}>
                                                {entry.items.map((item) => renderEntry(item, path))}
                                            </k-sidebar-section>
                                        ) : (
                                            renderEntry(entry, path)
                                        ),
                                    )}
                                </k-sidebar-section>
                            </>
                        ))}
                    </k-sidebar>
                    <k-content id="content" maxwidth="full" layout={fill ? "stretch" : "document"}>
                        <k-frame
                            class={fill ? "height-full" : undefined}
                            flex="column"
                            spacing={fill ? "card" : "article"}
                        >
                            {children}
                        </k-frame>
                    </k-content>
                    <k-toc slot="aside" for="#content" headings:nested="k-section[link], k-section[link\:path]" />
                </k-page>
            </k-content>
        </Page>
    );
}
