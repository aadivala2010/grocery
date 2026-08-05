/* Lucide-geometry icons, inlined so the app ships zero icon dependencies.
   One family, one stroke width, one 24px grid — see icon-style-consistent. */

type IconProps = { className?: string; strokeWidth?: number };

const base = (className = "w-5 h-5", strokeWidth = 1.75) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true,
  focusable: false,
});

export const PantryIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M4 4h16v5H4z" />
    <path d="M4 9v11h16V9" />
    <path d="M10 13h4" />
    <path d="M10 6.5h4" />
  </svg>
);

export const FreezerIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M12 3v18" />
    <path d="m4.2 7.5 15.6 9" />
    <path d="m4.2 16.5 15.6-9" />
    <path d="m9.5 5 2.5 2.5L14.5 5" />
    <path d="m9.5 19 2.5-2.5 2.5 2.5" />
  </svg>
);

export const FridgeIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
    <path d="M5 10h14" />
    <path d="M8.5 6v1.5" />
    <path d="M8.5 13v2" />
  </svg>
);

export const CartIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <circle cx="9" cy="20" r="1.3" />
    <circle cx="18" cy="20" r="1.3" />
    <path d="M2.5 3.5h2.2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H6" />
  </svg>
);

export const PlusIcon = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CheckIcon = ({ className, strokeWidth = 2.75 }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);

export const TrashIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M3.5 6h17" />
    <path d="M8.5 6V4.5A1.5 1.5 0 0 1 10 3h4a1.5 1.5 0 0 1 1.5 1.5V6" />
    <path d="M18.5 6v13a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V6" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

export const PencilIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M4 20h4L19 9a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
    <path d="m14.5 6.5 3.5 3.5" />
  </svg>
);

export const ChevronIcon = ({ className, strokeWidth = 2.25 }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);

export const CloseIcon = ({ className, strokeWidth = 2 }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const UndoIcon = ({ className, strokeWidth }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M3.5 8h11a5.5 5.5 0 0 1 0 11H9" />
    <path d="m7 3.5-3.5 4.5L7 12.5" />
  </svg>
);

export const BasketIcon = ({ className, strokeWidth = 1.5 }: IconProps) => (
  <svg {...base(className, strokeWidth)}>
    <path d="M3 9h18l-1.7 9.3a2 2 0 0 1-2 1.7H6.7a2 2 0 0 1-2-1.7L3 9Z" />
    <path d="m8 9 2.5-5M16 9l-2.5-5" />
    <path d="M9.5 13v3M14.5 13v3" />
  </svg>
);
