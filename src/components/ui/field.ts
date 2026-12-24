// The look of a form field in the ESC design system (github.com/esc-chula/esc-ui,
// Input and SelectTrigger): neutral 300 border, small radius, carmine focus ring.
// 46px tall with 14px text. The ring also stays while the field's list is open.
export const fieldClass =
  "group flex h-11.5 w-full min-w-0 items-center justify-between gap-2 rounded-sm border border-field-border bg-card px-3 text-left text-sm outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 data-[state=open]:ring-2 data-[state=open]:ring-primary data-[state=open]:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary";

/** Gap between a field and its open list. The focus ring takes 4px of it. */
export const FIELD_POPUP_OFFSET = 6;

/** A chevron that turns over while its field is open. */
export const chevronClass =
  "size-4 shrink-0 opacity-50 transition-transform group-data-[state=open]:rotate-180";
