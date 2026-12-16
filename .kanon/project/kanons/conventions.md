---
kanon:
  description: "Kallisto's component and styling conventions"
---

# Kallisto conventions

- Compose components rather than extending them
- Attribute names are lowercase with no hyphens, native or invented (`readonly`, `validateon`), apart from the `data-k-` and `data-kallisto-` prefixes

## Custom properties
- `--k-*` tokens are the only custom properties a consumer sets. Every other custom property is `--_*`: internal to Kallisto, including one a component hands to another
- A component reads a `--k-*` token through a local `--_*` alias
- Custom properties inherit through shadow boundaries, into nested instances of the same component and into slotted content. A component resets each `--_*` it owns on `:host` (`--_name: initial`), before any rule that sets it for an attribute
- A component gives a value to a child it renders by setting the child's `--_*` on the child element, from its own styles. That beats the child's reset
- Where a parent can't reach its children's elements (`k-table` and its cells), it sets the values on its own `:host`, after resetting them there

## Attributes vs tokens
- A styling attribute picks one token from a fixed set (`maxwidth="m"` on `k-table` reads `--k-table-max-width-m`). Themes and consumers override the token, so the attribute keeps working

## Marking state for styles
- Classes are preferred for shadow-root-only states (e.g. `blended`)
- When CSS can't reach it through `:state()`, or it is publicly visible (light-DOM), use `data-k-*` attributes

## Managing state
- Within a form:
  - Attributes represent "default" state, properties (accessors) represent "live" state
  - The component should track whether or not the user has touched it yet
  - When the attribute's value changes, the actual state of the component should change to match it, **if** the user has not touched it yet
  - On form resets, the default state should be loaded into the component state, regardless of whether the user has touched it yet
- Outside of a form:
  - Attributes *are* the state, and should bidirectionally reflect the state of the component
- Removing an attribute returns its property to the default declared on its field. `KallistoElement` handles this for properties declared with `property` from `core/base/property.ts`, never Lit's, so a new element only declares the default on the field

## Slots and attributes

- When a slot and an attribute set the same thing, the slot wins: the attribute's value is the slot's fallback content (`<slot name="label">${this.label}</slot>`)

## Fields and controls

- `k-field` is the component. It takes any content, and has no attribute for the type of field
- A `k-*-control` is what you slot into a `k-field` to set one up around that control. It always sits inside a `k-field`

## Passive

- Passive components listen to their inputs but don't perform the corresponding changes
- A component that wraps another and owns its state renders the inner one as `data-k-passive`, answers its request event, and stops that event so listeners see only the outer component's
- `data-k-passive` hands off operation of the control, not its internal mechanisms: state outside a component's public API (value entry in a form control, a highlighted option, search text, focus) is unaffected

## Events

- The suggested pattern for a change made in response to input: fire a cancelable request event through `shouldProceed`, make the change, then fire a change event. Use it where a listener would want to cancel or follow the change
- With the pattern, the request event fires when passive, and fires the same for a user's input, for code (`click()`) and for a command. The change event fires only when the component made the change
- `k:before:*` and `k:after:*` are the general-purpose request and change events. Use one when it matches, otherwise give the component its own
- An event unique to a component or a family of components is `k:<family>:*` (e.g. `k:menu:*`, `k:copy:*`, `k:table:*`)
- `k:trigger:*` events are commands: sent to a component to make it act (`k:trigger:on`, `k:trigger:off`, `k:trigger:toggle`, `k:trigger:status`). A component answers one only when it is the event's target, and carries it out through the same `k:before:*` and `k:after:*` as any other input
- What a component reports about itself is `k:after:*`. A command and a report never share a name (`k:trigger:status` is sent to a control, `k:after:status` is what it reports)

## Toggle, on and off

- Where one control flips a state (a section's header, a toggle button), fire `k:before:toggle` and `k:after:toggle`. `detail.state` is `"on"` or `"off"`: `on` is expanded, pressed or whichever option is closest semantically to "active"
- Where the inputs each go one way (hover shows, `Escape` hides), fire `k:before:on` / `k:after:on` and `k:before:off` / `k:after:off`. A component with both kinds of input, such as a menu, fires only `on` and `off`

## Controllers

- A controller reads its host's state through callbacks, not by assuming properties on the host (`getAnchor: () => this.anchor`, `isOn: () => this.open`)

## Shrinking in flex and grid

- A component that scrolls or clips its own content sets `min-width: 0` on `:host`, plus `min-height: 0` if it scrolls vertically, even when `overflow` on the host already implies it. Otherwise a flex or grid parent can't shrink it below its content's minimum size

## Pulling from other projects

- When told to match Hermes, Odyssey or Bulma, match the idea and the feature coverage, not the implementation
