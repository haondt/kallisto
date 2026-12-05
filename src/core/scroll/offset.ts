/** Set by a component with sticky regions on the element its slot sits in: how far down the stuck bars of the component and of those around it cover what scrolls under them, which scroll targets in it stay clear of. */
export const STICKY_BARS_HEIGHT = "--_sticky-bars-height";
/** A component's copy of the `STICKY_BARS_HEIGHT` it inherits, from the components around it. A property can't be set in terms of itself, so a component reads this one and sets the other. Its own sticky regions stick below it. */
export const STICKY_BARS_INHERITED = "--_sticky-bars-inherited";
/** Set by a component with sticky regions on the element its slot sits in: how far up the stuck docks of the component and of those around it cover what scrolls under them, which scroll targets in it stay clear of. */
export const STICKY_DOCKS_HEIGHT = "--_sticky-docks-height";
/** A component's copy of the `STICKY_DOCKS_HEIGHT` it inherits, for the same reason as `STICKY_BARS_INHERITED`. */
export const STICKY_DOCKS_INHERITED = "--_sticky-docks-inherited";
