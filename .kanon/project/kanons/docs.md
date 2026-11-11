# Docs
How to write pages in the docs site.

# Component pages

- A page has, in order: `ComponentTitle`, a `Demo` of typical use, `ImportSection`, `AttributesSection`, a `Usage` section, `EventsSection`, `VariablesSection`
- Every page has every section, even when its table will be empty, except `Usage`, which is left out when there is no use case to show
- The text under the title is one or two sentences on what the element is for

## Attributes
- Every attribute the component declares gets a row. `values` is for enumerations only, and `default` is left empty when there is none.
- A row's description is one sentence or less. Accepted formats (a duration, a selector) go there

## Usage
- A subsection is one use case: something a reader wants to do with the element (`Type and form`, `Disabled state`, `Loading states`)
- It shows what the attributes table can't: an effect, a combination or a pattern
- For enumerated styles, such as `variant`, use a table
  - Use matrices where it makes sense, e.g. a single `variant` x `color` matrix table, rather than one demo for each.
- A subsection's first sentence says what its demo is for
- Subsections are `<k-section flex="column" gap="card">`

## Events
- Every event the element dispatches gets a row, including ones it dispatches on its parent
- `detail` lists each field of the event's `detail` with a description. `cancelEffect` says what cancelling does, and is left empty when the event can't be cancelled
- A description is up to two sentences and says when the event fires
