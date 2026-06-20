import type { JSX } from "react";

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-label"?: string;
};

const baseProps = (size: number, sw: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: sw,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const PenIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Pen">
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

export const EraserIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Eraser">
    <path d="M20 20H7L3 16c-1-1-1-3 0-4L13 2l9 9-9 9" />
    <path d="M7 12l5 5" />
  </svg>
);

export const LassoIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Lasso">
    <path d="M3.5 8.5C5 5 9 3 12 3c4 0 8 2.5 8 6 0 2-1.5 3.5-3.5 4.5" />
    <path d="M14 16c-1 1.5-2 3.5-2 4.5 0 1.5 1 2.5 2.5 2.5 2 0 4-2 4-4 0-1-.5-2-1.5-2.5" />
    <path d="M9 5C7 5.5 4 7 4 9.5" />
  </svg>
);

export const TextIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Text">
    <path d="M4 7V4h16v3" />
    <path d="M9 20h6" />
    <path d="M12 4v16" />
  </svg>
);

export const UndoIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Undo">
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-15-6.7L3 13" />
  </svg>
);

export const TrashIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Clear">
    <path d="M3 6h18" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

export const SettingsIcon = ({ size = 20, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Settings">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

export const SendIcon = ({ size = 18, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Send">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

export const ChevronDownIcon = ({ size = 14, strokeWidth = 2.5, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Open">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const CloseIcon = ({ size = 18, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Close">
    <path d="M18 6L6 18" />
    <path d="M6 6l12 12" />
  </svg>
);

export const SparkleIcon = ({ size = 16, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="AI">
    <path d="M12 3l1.8 4.5L18 9l-4.2 1.5L12 15l-1.8-4.5L6 9l4.2-1.5z" />
    <path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" />
    <path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z" />
  </svg>
);

export const ImageIcon = ({ size = 14, strokeWidth = 2, className }: IconProps): JSX.Element => (
  <svg {...baseProps(size, strokeWidth)} className={className} aria-label="Snapshot">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
  </svg>
);
