import React from "react";

export default function SamvaadLogo({
  className = "h-8 w-8",
}: {
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="var(--color-accent, #C8552D)" />
      <rect x="14" y="25" width="6" height="14" rx="3" fill="#FFF8F1" />
      <rect x="24" y="16" width="6" height="32" rx="3" fill="#FFF8F1" />
      <rect x="34" y="21" width="6" height="22" rx="3" fill="#FFE0CC" />
      <rect x="44" y="18" width="6" height="28" rx="3" fill="#FFF8F1" />
    </svg>
  );
}
