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
      <circle cx="32" cy="32" r="5" fill="#FFF8F1" />
      <path d="M24 23A12 12 0 0 0 24 41" stroke="#FFF8F1" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 23A12 12 0 0 1 40 41" stroke="#FFF8F1" strokeWidth="4" strokeLinecap="round" />
      <path d="M16.5 16A22 22 0 0 0 16.5 48" stroke="#FFE0CC" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M47.5 16A22 22 0 0 1 47.5 48" stroke="#FFE0CC" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
