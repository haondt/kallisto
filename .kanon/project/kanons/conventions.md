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
- Removing an attribute returns its property to the default declared on its field. `KallistoElement` handles this for properties declared with `property` from `core/base/property.ts`, never Lit's, so a new element only declares the default on the field

## Passive

- Passive components listen to their triggers but don't perform the corresponding changes
- A component that wraps another and owns its state renders the inner one as `passive`, answers its request event, and stops that event so listeners see only the outer component's
- State outside of a components public api (value entry in a form control, a highlighted option, a search text, focus), are not affected by `passive`. `passive`s job is to hand off operation of the control, but not its internal mechanisms.

## Events

- The suggested pattern for a change made in response to input: fire a cancelable request event through `shouldProceed`, make the change, then fire a change event. Use it where a listener would want to cancel or follow the change
- With the pattern, the request event fires when passive, and fires the same for a user's input and for code (`click()`). The change event fires only when the component made the change
- `k:before:*` and `k:after:*` are general-purpose events. Use one when it matches, otherwise give the component its own
- An event unique to a component or a family of components is `k:<family>:*` (e.g. `k:menu:*`, `k:copy:*`, `k:table:*`)

## Toggle, on and off

- Where one control flips a state (a section's header, a toggle button), fire `k:before:toggle` and `k:after:toggle`. `detail.state` is `"on"` or `"off"`: `on` is expanded, toggled or whichever option is closest semantically to "active".
- Where the triggers each go one way (hover shows, `Escape` hides), fire `k:before:on` / `k:after:on` and `k:before:off` / `k:after:off`. A component with both kinds of trigger, such as a menu, fires only `on` and `off`

# Pulling from other projects

- When told to match Hermes, Odyssey or Bulma, match the idea and the feature coverage, not the implementation

# On htmx
- htmx is used by the docs site and the htmx pages only, never in component page examples
- htmx is optional, and only htmx 4 is supported. Don't mention other versions of htmx
- Behavior that exists only for compatibility with htmx (e.g. methods that read a form control), and that Kallisto itself doesn't need (e.g. native forms and `k-form` don't need them), is documented in `docs/htmx` under the relevant component(s)
