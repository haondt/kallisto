# Docs
How to write pages in the docs site.

# Terms

- "element": anything in the DOM
- "native element": non-`k-*` elements
- "component": `k-*` elements
- "proxy": component that provides equivalent, alternative or enhanced version of a native element's behavior.
  - doesn't have to keep the native elements contract, just more or less fill the same role practically (e.g. `<k-select-control>` for `<select>`, `<k-code-block>` for `<pre>`)

# Sidebar

- The line in the sidebar seperates pages about components (below) from pages about everything else (above)
- A component's page goes in its category's section (`Overlays`, `Navigation`, `Layout`, etc). The user decides the categories and which components belong to one: ask, don't infer
- A component with no category goes in `Proxies` if it is a proxy, otherwise in `Components`

# Other pages

- Use labelled sections where they break a page up naturally. They are rare, and a section holds subsections at most one level deep
- A top-level section has `link`, so it can be linked to. Subsections and the page's title section don't

# Component pages

- A component page has, in order: `ComponentTitle`, a `Demo` of typical use, `ImportSection`, `AttributesSection`, `SlotsSection`, `PartsSection`, a `Usage` section, `EventsSection`, `PassiveSection`, `VariablesSection`
- Every page has every section, even when its table will be empty, except `Usage`, which is left out when there is no use case to show
- The text under the title is one or two sentences on what the component is for
- Every section on the page has `link`, and each `Usage` subsection has `link:path` in its place. The title section has neither

## Attributes
- Every attribute the component declares gets a row. `values` is for enumerations only, and `default` is left empty when there is none.
- `required` marks an attribute the component doesn't work without, and is left out otherwise
- A row's description is one sentence or less. Accepted formats (a duration, a selector) go there

## Usage
- The section is a `UsageSection`, and each subsection goes inside it
- A subsection is one use case: something a reader wants to do with the component (`Type and form`, `Disabled state`, `Loading states`)
- It shows what the attributes table can't: an effect, a combination or a pattern
- For enumerated styles, such as `variant`, use a table
  - Use matrices where it makes sense, e.g. a single `variant` x `color` matrix table, rather than one demo for each.
- A subsection's first sentence says what its demo is for
- Subsections are `<k-section link:path flex="column" gap="card">`

## Slots and parts
- Every slot the component renders gets a row in `SlotsSection`, the default slot included. Every `part` it exposes gets a row in `PartsSection`
- A description is one sentence or less

## Events
- Every event the component dispatches or listens for gets a row, including ones it dispatches on its parent
- `detail` lists each field of the event's `detail` with a description. `cancelEffect` says what cancelling does, and is left empty when the event can't be cancelled
- A description is up to two sentences and says when the event fires, or what the component does when it receives it

## Passive behavior
- Every piece of wiring that passive turns off gets a row: `active` says what the component does on its own, `passive` what it does in place of that
- With none, `behaviors` is empty and the section says `[passive]` has no effect
