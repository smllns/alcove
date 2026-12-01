import { useRef, useState } from 'react';

// A menu opening from a button: whether it's open, what goes on the button
// (`triggerProps`: what it is to a screen reader, and tapping it opening
// or closing the menu) and what goes on its Popover (`popoverProps`,
// closing on Escape or a tap elsewhere)
export function usePopoverMenu() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return {
    open,
    setOpen,
    trigger,
    triggerProps: {
      ref: trigger,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': open,
      onClick: () => setOpen((was) => !was),
    },
    popoverProps: { open, anchor: trigger, onClose: () => setOpen(false) },
  };
}
