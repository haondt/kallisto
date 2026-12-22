---
kanon:
  description: "Kallisto's naming, comment and code style"
---

# Style

## Names

- Make the code explain itself: a name says what a thing holds or does, so a reader of one line needs no comment
- Don't use bare participles, abbreviations or single words that need context (`lastSeen`, `data`, `flag`, `handle`)
- A function's name says what it does and to what: a verb phrase, not a bare noun. Prefer `bindAriaToContext` to `bindAria`, because a reader of the call site should not need the definition. The object can be left out when it is the component itself (`close`, `toggleOpen`)
- A name that takes its meaning from the file it lives in will be imported into others: make it carry the meaning on its own
- Use one verb for one kind of thing. `forward` copies a host attribute onto a target, `bind` sets up callbacks driven by context state. Don't stretch a verb to cover a different job
- PascalCase is for types and classes
- A module-level value that is never mutated is `CONSTANT_CASE`: primitives, regexes, `as const` lists, and object or array literals that are only read. Mutated collections, instances and call results are camelCase
- A set of related string values that two places must agree on (a custom state, an event type) is one `as const` object whose keys are the values in camelCase: `CONTROL_STATES.seamless`, and `COLORS.textStrong` for `"text-strong"`. Only `-` and `:` start a new word. Write digits out in place: `twoxl` for `"2xl"`, `twoXl` for `"2-xl"`
- The values an attribute accepts are listed once, in `values` of its component's spec (`<name>.spec.ts`), and the type comes from `AttributeValue`. They are not an `as const` object

## Handlers

- A function whose behavior a short verb phrase can state is named with that phrase: `toggleOpen`, `close`, `chooseItem`
- A function whose behavior is too involved for a short verb phrase is a handler. Its name is the feature it implements, followed by `Handler`: `closeOnScrollHandler`, `keyboardNavigationHandler`
- A handler's name describes the feature as a whole, not each step. `closeOnScrollHandler` owns the `closeonscroll` behavior, including the case where the attribute is unset and nothing closes
- Never name a function `on<Event>` or `<event>Handler` (`onClick`, `clickHandler`), whether or not it is an event listener. A reader of the call site should learn what happens, not which event fired

## Name patterns

- Write a family of names with `*` for the part that varies: `k:before:*`, `--k-*`, `<k-*>`. Don't use an ellipsis for it

## Magic strings

- A string that two places must agree on (a custom state in JS and in a `:state()` selector, an event type) is a named constant, imported by both
- Interpolate such a constant into CSS with `unsafeCSS`

## Comments

- Don't add comments to components (`src/components/`), doc comments included. Prefer self-documenting code and locality of behavior
- Elsewhere, reach for a better name, a smaller function or a named constant before a comment
- A comment that explains a confusing name means the name should change
- Outside components, document a member above the member, not in its type's header comment. The header says what the type is for and what its members can't express

## Modules

- Import from the file that defines a thing. Outside `src/index.ts` and the `index.ts` of each component folder, which are the package's entry points, don't write an `index.ts` that re-exports a folder

## HTML

- HTML / jsx used in the docs site is read and edited by people, so it should be easily parseable. This includes generated snippets, such as that used for tables in demos
- Join generated siblings with a newline and the indent they sit at
- Opening tags may share a line (`<k-td><k-menu>`), and so may closing tags (`</k-menu></k-td>`), but closing tags shouldn't precede opening tags on the same line. No `</k-td><k-td>` or `</k-tr><k-tr>`. Inline tags (`a`, `em`, `strong`, `span`, `code`, `k-code`, `ComponentTag`) may follow each other within a line of text
