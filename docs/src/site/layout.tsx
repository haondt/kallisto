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
    /** The group stays open and can't be collapsed. */
    alwaysOpen?: boolean;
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
            { href: "/about/components", text: "Components" },
            { href: "/about/playground", text: "Playground" },
            { href: "/about/performance", text: "Performance" },
            { href: "/about/release-notes", text: "Release notes" },
        ],
    },
    {
        label: "Configuration",
        entries: [
            { href: "/configuration/options", text: "Options" },
            { href: "/configuration/providing-icons", text: "Providing icons" },
            { href: "/configuration/progressive-loading", text: "Progressive loading" },
            { href: "/configuration/internationalization", text: "Internationalization" },
            { href: "/configuration/code-languages", text: "Code languages" },
        ],
    },
    {
        label: "Concepts",
        entries: [
            { href: "/concepts/events", text: "Events" },
            { href: "/concepts/lite-components", text: "Lite components" },
            { href: "/concepts/passive-components", text: "Passive components" },
            { href: "/concepts/selecting-elements", text: "Selecting elements" },
            { href: "/concepts/timespans", text: "Timespans" },
        ],
    },
    {
        label: "Styling",
        entries: [
            { href: "/styling/breakpoints", text: "Breakpoints" },
            { href: "/styling/fonts", text: "Fonts" },
            { href: "/styling/layering", text: "Layering" },
            { href: "/styling/stylesheets", text: "Stylesheets" },
            { href: "/styling/themes", text: "Themes" },
        ],
    },
    {
        label: "Kallisto × htmx",
        entries: [
            { href: "/htmx/overview", text: "Overview" },
            { href: "/htmx/morph-swaps", text: "Morph swaps" },
            {
                label: "Components",
                items: [
                    { href: "/htmx/button", text: "Button" },
                    { href: "/htmx/chip", text: "Chip" },
                    { href: "/htmx/forms", text: "Forms" },
                    { href: "/htmx/sidebar", text: "Sidebar" },
                    { href: "/htmx/toasts", text: "Toasts" },
                ],
            },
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
        label: "Components",
        alwaysOpen: true,
        dividerBefore: true,
        entries: [
            { href: "/components/a", text: "A" },
            { href: "/components/button", text: "Button" },
            { href: "/components/buttons", text: "Buttons" },
            { href: "/components/card", text: "Card" },
            { href: "/components/code-block", text: "Code block" },
            { href: "/components/context-menu", text: "Context menu" },
            { href: "/components/device", text: "Device" },
            { href: "/components/dialog", text: "Dialog" },
            { href: "/components/frame", text: "Frame" },
            { href: "/components/icon", text: "Icon" },
            { href: "/components/menu", text: "Menu" },
            { href: "/components/menu-button", text: "Menu button" },
            { href: "/components/menu-hr", text: "Menu hr" },
            { href: "/components/menu-item", text: "Menu item" },
            { href: "/components/page", text: "Page" },
            { href: "/components/popover", text: "Popover" },
            { href: "/components/section", text: "Section" },
            { href: "/components/skeleton-card", text: "Skeleton card" },
            { href: "/components/spinner", text: "Spinner" },
            { href: "/components/status", text: "Status" },
            { href: "/components/tab", text: "Tab" },
            { href: "/components/tabbed-layout", text: "Tabbed layout" },
            { href: "/components/table", text: "Table" },
            { href: "/components/tabs", text: "Tabs" },
            { href: "/components/text-control", text: "Text control" },
            { href: "/components/toast", text: "Toast" },
            { href: "/components/toasts", text: "Toasts" },
            { href: "/components/tooltip", text: "Tooltip" },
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
                        <k-a slot="middle" variant="button:ghost">
                            <a hx-boost="true" href={url("about/overview")}>
                                Overview
                            </a>
                        </k-a>
                        <k-a slot="middle" variant="button:ghost">
                            <a hx-boost="true" href={url("about/components")}>
                                Components
                            </a>
                        </k-a>
                    </k-site-header>
                    <k-sidebar
                        slot="sidebar"
                        hx-swap:inherited="outerMorph"
                        hx-boost:inherited="true"
                        hx-select:inherited="#content"
                        hx-target:inherited="#content"
                        gap="card"
                    >
                        {NAVIGATION.map((group) => {
                            const entries = group.entries.map((entry) =>
                                isSubsection(entry) ? (
                                    <k-sidebar-section label={entry.label}>
                                        {entry.items.map((item) => renderEntry(item, path))}
                                    </k-sidebar-section>
                                ) : (
                                    renderEntry(entry, path)
                                ),
                            );
                            return (
                                <>
                                    {group.dividerBefore ? <k-sidebar-hr /> : null}
                                    <k-sidebar-section
                                        label={group.label}
                                        collapsible={!group.alwaysOpen}
                                        collapsed={
                                            !group.alwaysOpen &&
                                            !group.entries.some((entry) => hrefsOf(entry).includes(path))
                                        }
                                    >
                                        {entries}
                                    </k-sidebar-section>
                                </>
                            );
                        })}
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
