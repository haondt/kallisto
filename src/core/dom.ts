// What the node is drawn inside: the slot it is assigned to, else its parent, else the host of the shadow root it tops.
export function getFlatTreeParent(node: Element): Element | null {
    return node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
}

const KEYWORD_SELECTOR =
    /^(parent|ancestors?|child|children|descendants?|next|previous|siblings?|seniors?|juniors?)(?:\s+(\S.*))?$/s;

// Elements after `origin`'s subtree in document order, nearest first, or before it and outside its ancestors.
function findElementsAround(origin: Element, selector: string, direction: "next" | "previous") {
    const candidates = [...(origin.getRootNode() as ParentNode).querySelectorAll(selector)];
    if (direction === "next") {
        return candidates.filter(
            (match) =>
                origin.compareDocumentPosition(match) & Node.DOCUMENT_POSITION_FOLLOWING && !origin.contains(match),
        );
    }
    return candidates
        .filter(
            (match) =>
                origin.compareDocumentPosition(match) & Node.DOCUMENT_POSITION_PRECEDING && !match.contains(origin),
        )
        .reverse();
}

// The matching siblings of `origin`: all of them in document order, those before it nearest first, or those after it.
function findSiblings(origin: Element, selector: string, which: "all" | "before" | "after") {
    const siblings = [...(origin.parentNode?.children ?? [])];
    const index = siblings.indexOf(origin);
    const candidates = {
        all: siblings.filter((sibling) => sibling !== origin),
        before: siblings.slice(0, index).reverse(),
        after: siblings.slice(index + 1),
    }[which];
    return candidates.filter((sibling) => sibling.matches(selector));
}

/**
 * The elements a selector finds for `origin`. A selector starting with a keyword searches from `origin`, and anything
 * else is a CSS selector for the tree `origin` is in:
 * - `parent <css>`: the parent, when it matches
 * - `ancestor <css>` and `ancestors <css>`: the nearest, or every, ancestor that matches, nearest first
 * - `child <css>` and `children <css>`: the first, or every, direct child that matches
 * - `descendant <css>` and `descendants <css>`: the first, or every, descendant that matches
 * - `sibling <css>` and `siblings <css>`: the first, or every, sibling that matches, in document order
 * - `senior <css>` and `seniors <css>`: the nearest, or every, sibling before `origin` that matches, nearest first
 * - `junior <css>` and `juniors <css>`: the first, or every, sibling after `origin` that matches
 * - `next <css>` and `previous <css>`: the first match after or before `origin`, in document order
 *
 * A keyword without a selector uses `*`, so `ancestor` is the parent, `descendant` the first child and `senior` the
 * sibling right before `origin`.
 *
 * Throws a `SyntaxError` when the CSS isn't valid.
 */
export function findElementsByExtendedSelector(origin: Element, selector: string): Element[] {
    const trimmedSelector = selector.trim();
    const [, keyword, cssSelector = "*"] = KEYWORD_SELECTOR.exec(trimmedSelector) ?? [];
    if (!keyword) return [...(origin.getRootNode() as ParentNode).querySelectorAll(trimmedSelector)];
    switch (keyword) {
        case "parent":
            return origin.parentElement?.matches(cssSelector) ? [origin.parentElement] : [];
        case "child":
            return [...origin.children].filter((child) => child.matches(cssSelector)).slice(0, 1);
        case "children":
            return [...origin.children].filter((child) => child.matches(cssSelector));
        case "ancestor":
        case "ancestors": {
            const matches: Element[] = [];
            for (let node = origin.parentElement; node; node = node.parentElement)
                if (node.matches(cssSelector)) matches.push(node);
            return keyword === "ancestor" ? matches.slice(0, 1) : matches;
        }
        case "descendant": {
            const match = origin.querySelector(cssSelector);
            return match ? [match] : [];
        }
        case "descendants":
            return [...origin.querySelectorAll(cssSelector)];
        case "sibling":
            return findSiblings(origin, cssSelector, "all").slice(0, 1);
        case "siblings":
            return findSiblings(origin, cssSelector, "all");
        case "senior":
            return findSiblings(origin, cssSelector, "before").slice(0, 1);
        case "seniors":
            return findSiblings(origin, cssSelector, "before");
        case "junior":
            return findSiblings(origin, cssSelector, "after").slice(0, 1);
        case "juniors":
            return findSiblings(origin, cssSelector, "after");
        default:
            return findElementsAround(origin, cssSelector, keyword as "next" | "previous").slice(0, 1);
    }
}
