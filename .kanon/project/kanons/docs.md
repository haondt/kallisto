---
kanon:
  description: "How to write pages in the docs site"
---

# Docs

- `docs/` is the demo and documentation site: hand-written, user-reviewed pages. Keep its prose short, user-facing and accurate
- `internal-docs/` is Claude's own notes. Never render or copy it into `docs/`

## Terms

- "element": anything in the DOM
- "native element": non-`k-*` elements
- "component": `k-*` elements
- "proxy": component that provides an equivalent, alternative or enhanced version of a native element's behavior
  - doesn't have to keep the native element's contract, just more or less fill the same role practically (e.g. `<k-select-control>` for `<select>`, `<k-code-block>` for `<pre>`)
- "lite component": `<k-lite-*>` element that is the CSS-only version of a component. It is never registered, only styled by a stylesheet

## Naming components in prose

- Write a component's tag with `<ComponentTag component="section" />`
- Use `<k-code safe>` for any other tag or pattern: `<k-code safe>{"<k-lite-*>"}</k-code>`.

## Sidebar

- The line in the sidebar separates pages about components (below) from pages about everything else (above)
- The user decides where every component page goes: ask, don't infer
- A component's page goes in its category's section (`Overlays`, `Navigation`, `Layout`, etc). `Proxies` and `Components` hold the ones with no category

## Other pages

- Use labelled sections where they break a page up naturally. They are rare, and a section holds subsections at most one level deep
- A top-level section has `link`. The page's title section doesn't
- A subsection has `link` only when a reader would want to link straight to it

## Component pages

- A component page has, in order: `ComponentTitle`, a `Demo` of typical use, `ImportSection`, `AttributesSection`, `SlotsSection`, `PartsSection`, `UsageSection`, `EventsSection`, `PassiveSection`, `LiteSection`, `ApiSection`, `VariablesSection`
- Every page has every section, even when its table will be empty, except `UsageSection`, which is left out when there is no use case to show, `LiteSection`, which is left out when the component has no lite version, and `ApiSection`, which is left out when there is nothing to put in it
- The text under the title is one or two sentences on what the component is for
- Every section on the page has `link`, and each `UsageSection` subsection has `link:path` in its place. The title section has neither
- A table row's description is one sentence or less, and an event's is up to two

### Attributes
- Every attribute the component declares gets a row. `values` is for enumerations only, and `default` is left empty when there is none
- `required` marks an attribute the component doesn't work without, and is left out otherwise
- Accepted formats (a duration, a selector) go in the description

### Slots and parts
- Every slot the component renders gets a row in `SlotsSection`, the default slot included. Every `part` it exposes gets a row in `PartsSection`
- A slot that sets the same thing as an attribute is documented as "in place of the `x` attribute"

### Usage
- A subsection is one use case: something a reader wants to do with the component (`Type and form`, `Disabled state`, `Loading states`)
- It shows what the attributes table can't: an effect, a combination or a pattern
- For enumerated styles, such as `variant`, use a table
  - Use matrices where it makes sense, e.g. a single `variant` x `color` matrix table, rather than one demo for each
- A subsection's first sentence says what its demo is for
- Subsections are `<k-section link:path flex="column" gap="card">`

### Events
- Every event the component dispatches or listens for gets a row, including ones it dispatches on its parent
- `detail` lists each field of the event's `detail` with a description. `cancelEffect` says what cancelling does, and is left empty when the event can't be cancelled
- A description says when the event fires, or what the component does when it receives it

### Passive behavior
- Every piece of wiring that passive turns off gets a row: `active` says what the component does on its own, `passive` what it does in place of that. `input` says what sets it off, and is given on every row or none
- With none, `behaviors` is empty and the section says `[passive]` has no effect

### Lite component
- Lists the attributes the lite component supports, then each way it behaves differently from the component

### API
- For what is only read or set from script: public properties with no attribute, and public methods
- One `k-table` per kind of member, headed `Properties` (or `Methods`), with an empty second header. A row is the member's name in `k-code` and a description
- A description says what the member is, then what it does

## htmx
- htmx is used by the docs site and the htmx pages only, never in component page examples
- htmx is optional, and only htmx 4 is supported. Don't mention other versions of htmx
- Behavior that exists only for compatibility with htmx (e.g. methods that read a form control), and that Kallisto itself doesn't need (e.g. native forms and `k-form` don't need them), is documented in `docs/htmx` under the relevant component(s)
