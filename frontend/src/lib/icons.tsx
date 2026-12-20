import React from "react";

interface MarkProps {
  className?: string;
}

export const SearchMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.5 10.5L14 14" strokeLinecap="round" />
  </svg>
);

export const CloseMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M4 4L12 12M12 4L4 12" strokeLinecap="round" />
  </svg>
);

export const ChevronMark: React.FC<MarkProps & { direction?: "down" | "right" | "left" | "up" }> = ({
  className = "w-4 h-4",
  direction = "down",
}) => {
  const rotation =
    direction === "right"
      ? "-rotate-90"
      : direction === "left"
      ? "rotate-90"
      : direction === "up"
      ? "rotate-180"
      : "";
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`${className} ${rotation} transition-transform duration-150`}
      aria-hidden="true"
    >
      <path d="M4 6L8 10L12 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const MenuMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5" strokeLinecap="round" />
  </svg>
);

export const CheckMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className={className} aria-hidden="true">
    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const AlertMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.8V8.5M8 11.1V11.3" strokeLinecap="round" />
  </svg>
);

export const ThemeMark: React.FC<MarkProps & { mode: "dark" | "light" }> = ({
  className = "w-4 h-4",
  mode,
}) =>
  mode === "dark" ? (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <path d="M11.5 10.6A4.5 4.5 0 0 1 5.4 4.5a4.8 4.8 0 1 0 6.1 6.1Z" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 2V3.2M8 12.8V14M2 8H3.2M12.8 8H14M3.8 3.8L4.6 4.6M11.4 11.4L12.2 12.2M12.2 3.8L11.4 4.6M4.6 11.4L3.8 12.2" strokeLinecap="round" />
    </svg>
  );

export const ExpandMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M9.5 2.5H13.5V6.5M6.5 13.5H2.5V9.5M13.5 2.5L9 7M2.5 13.5L7 9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SidebarMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <rect x="2" y="3" width="12" height="10" rx="1.5" />
    <path d="M6 3V13" />
  </svg>
);

export const PlayMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4.5 3.2L12.5 8L4.5 12.8V3.2Z" />
  </svg>
);

export const PauseMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <rect x="4" y="3.5" width="2.8" height="9" rx="0.6" />
    <rect x="9.2" y="3.5" width="2.8" height="9" rx="0.6" />
  </svg>
);

export const ResetMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M3 5.5A5.5 5.5 0 1 1 3.4 10.5" strokeLinecap="round" />
    <path d="M3 2.5V5.8H6.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StepMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <path d="M3.5 3.5L9.5 8L3.5 12.5V3.5Z" />
    <rect x="11" y="3.5" width="1.8" height="9" rx="0.5" />
  </svg>
);

export const ShuffleMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 4.5H5L10.5 11.5H13.5M10.5 4.5H13.5M2.5 11.5H5L7 9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 3L13.8 4.5L12 6M12 10L13.8 11.5L12 13" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FastForwardMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <path d="M2.5 4L7.8 8L2.5 12V4ZM8.5 4L13.8 8L8.5 12V4Z" />
  </svg>
);

export const AxisFitMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 13L13.5 3" strokeLinecap="round" />
    <circle cx="5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
    <path d="M5 7.5L6.8 9.2M10.5 10L9 7.2" strokeLinecap="round" strokeDasharray="1.5 1.5" />
  </svg>
);

export const HomeMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 7.2L8 2.5L13.5 7.2V13.2H9.8V9.2H6.2V13.2H2.5V7.2Z" strokeLinejoin="round" />
  </svg>
);

export const BookMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 3.5C4.5 3 6.5 3.5 8 4.6C9.5 3.5 11.5 3 13.5 3.5V12.5C11.5 12 9.5 12.4 8 13.4C6.5 12.4 4.5 12 2.5 12.5V3.5Z" strokeLinejoin="round" />
    <path d="M8 4.6V13.4" />
  </svg>
);

export const NotebookMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <rect x="3" y="2.2" width="10" height="11.6" rx="1.5" />
    <path d="M6 6.2L8 8L6 9.8M9.2 9.8H11" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DatabaseMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <ellipse cx="8" cy="4.2" rx="4.8" ry="1.8" />
    <path d="M3.2 4.2V11.8C3.2 12.8 5.3 13.6 8 13.6C10.7 13.6 12.8 12.8 12.8 11.8V4.2" />
    <path d="M3.2 8C3.2 9 5.3 9.8 8 9.8C10.7 9.8 12.8 9 12.8 8" />
  </svg>
);

export const RoadmapMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="4" cy="4" r="1.6" />
    <circle cx="12" cy="8" r="1.6" />
    <circle cx="4" cy="12" r="1.6" />
    <path d="M5.6 4.4H8.5C9.6 4.4 10.4 5.2 10.4 6.4V6.6M5.6 11.6H8.5C9.6 11.6 10.4 10.8 10.4 9.6V9.4" strokeLinecap="round" />
  </svg>
);

export const LabMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M6 2.5H10M6.5 2.5V6L3.2 11.8C2.8 12.6 3.3 13.5 4.2 13.5H11.8C12.7 13.5 13.2 12.6 12.8 11.8L9.5 6V2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.2 9.5H10.8" />
  </svg>
);

export const ArenaMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="8" cy="8" r="5.5" />
    <circle cx="8" cy="8" r="2.2" />
    <path d="M8 1.5V3.5M8 12.5V14.5M1.5 8H3.5M12.5 8H14.5" strokeLinecap="round" />
  </svg>
);

export const ToolboxMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <rect x="2.2" y="5" width="11.6" height="8.2" rx="1.5" />
    <path d="M5.8 5V3.4C5.8 2.9 6.2 2.5 6.7 2.5H9.3C9.8 2.5 10.2 2.9 10.2 3.4V5" />
    <path d="M2.2 8.5H13.8" />
  </svg>
);

export const SettingsMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5" strokeLinecap="round" />
    <circle cx="5.5" cy="4.5" r="1.4" fill="var(--bg-surface)" />
    <circle cx="10.5" cy="8" r="1.4" fill="var(--bg-surface)" />
    <circle cx="6.5" cy="11.5" r="1.4" fill="var(--bg-surface)" />
  </svg>
);

export const StreakMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <path d="M3.5 12.5V9.2M8 12.5V6.2M12.5 12.5V3.5" strokeLinecap="round" />
  </svg>
);

export const PinMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M5.5 3H10.5L9.8 7L12 9.2V10.5H4V9.2L6.2 7L5.5 3Z" strokeLinejoin="round" />
    <path d="M8 10.5V14" strokeLinecap="round" />
  </svg>
);

export const LinkMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M6.8 9.2L9.2 6.8" strokeLinecap="round" />
    <path d="M6 10.8L4.8 12C3.8 13 2.2 13 1.4 12C0.6 11.2 0.8 9.6 1.8 8.6L3.6 6.8C4.6 5.8 6.2 5.8 7 6.8" strokeLinecap="round" transform="translate(1 0.5)" />
    <path d="M9 5.2L10.2 4C11.2 3 12.8 3 13.6 4C14.4 4.8 14.2 6.4 13.2 7.4L11.4 9.2C10.4 10.2 8.8 10.2 8 9.2" strokeLinecap="round" transform="translate(-1 -0.5)" />
  </svg>
);

export const IoaiMark: React.FC<MarkProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="8" cy="6" r="3.5" />
    <path d="M6 9L4.8 14L8 12.3L11.2 14L10 9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
