---
kanon:
  description: "Kallisto's component and styling conventions"
---

# Kallisto conventions

- Tunables follow the token pattern: a `--k-*` token, read in the component through a local alias
- Compose components rather than extending them
- Attribute names are lowercase with no hyphens, native or invented (`readonly`, `validateon`). Leave the property's `attribute` option out and let Lit derive the name. `data-k-*` is the one exception, for markers the library sets itself

## Attributes vs tokens
- When it comes to styling, attribute selects which token to use, from a fixed set of values (enumerations, bools, etc)
- The attribute selections is reflected by a token (`maxwidth="m"` -> `max-width: --max-width-m;`).
- Themes/user styling can override the tokens and the attributes remain functional.

## Managing state
- Within a form:
  - Attributes represent "default" state, properties (accessors) represent "live" state
  - The component should track whether or not the user has touched it yet
  - When the attribute's value changes, the actual state of the component should change to match it, **if** the user has not touched it yet
  - On form resets, the default state should be loaded into the component state, regardless of whether the user has touched it yet.
- Outside of a form:
  - Attributes *are* the state, and should bidirectionally reflect the state of the component

# Pulling from other projects

- When told to match Hermes, Odyssey or Bulma, match the idea and the feature coverage, not the implementation

# On htmx
- htmx is used by the docs site and the htmx pages only, never in component page examples
- htmx is optional, and only htmx 4 is supported. Don't mention other versions of htmx
- Behavior that exists only for compatibility with htmx (e.g. methods that read a form control), and that Kallisto itself doesn't need (e.g. native forms and `k-form` don't need them), is documented in `docs/htmx` under the relevant component(s)
