// Shared by the clickable parts of the home and request screens. A disabled
// Button takes no pointer events, so it keeps the default cursor and shows none
// of these.
const CLICKABLE =
  "cursor-pointer transition duration-150 motion-reduce:transition-none";

/** For Button, which brings its own hover and focus styles. */
export const BUTTON_STATES = `${CLICKABLE} active:brightness-90`;

/** For coloured pills, which darken and keep their status colour. */
export const CHIP_STATES = `${CLICKABLE} hover:brightness-95 active:brightness-90`;

/** For white surfaces: selects, cards and table rows. */
export const SURFACE_STATES = `${CLICKABLE} hover:bg-muted active:bg-accent`;
