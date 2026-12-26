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
      <defs>
        <radialGradient id="sv-logo-bg" cx="50%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#E9753E" />
          <stop offset="55%" stopColor="#C8552D" />
          <stop offset="100%" stopColor="#8A2F15" />
        </radialGradient>
        <radialGradient id="sv-logo-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE6B8" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FFB870" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFB870" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sv-logo-arc" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF8F1" />
          <stop offset="50%" stopColor="#FFD8A8" />
          <stop offset="100%" stopColor="#FFF8F1" />
        </linearGradient>
        <linearGradient id="sv-logo-arc-outer" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFE4CC" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#FFE4CC" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE4CC" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill="url(#sv-logo-bg)" />
      <rect x="2.5" y="2.5" width="59" height="59" rx="13.5" stroke="#FFE0C2" strokeOpacity="0.28" strokeWidth="1" />

      <circle cx="32" cy="32" r="24" stroke="#FFE0C2" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2.5 3.5" />

      <circle cx="32" cy="32" r="14" fill="url(#sv-logo-halo)">
        <animate attributeName="r" values="12;16;12" dur="3.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.75;1;0.75" dur="3.6s" repeatCount="indefinite" />
      </circle>

      <path d="M32 10.5C33.4 13.6 33.4 15.8 32 18.5C30.6 15.8 30.6 13.6 32 10.5Z" fill="#FFE0B8" fillOpacity="0.9" />
      <path d="M32 53.5C33.4 50.4 33.4 48.2 32 45.5C30.6 48.2 30.6 50.4 32 53.5Z" fill="#FFE0B8" fillOpacity="0.9" />

      <path d="M16 15.5A23 23 0 0 0 16 48.5" stroke="url(#sv-logo-arc-outer)" strokeWidth="2.75" strokeLinecap="round" />
      <path d="M48 15.5A23 23 0 0 1 48 48.5" stroke="url(#sv-logo-arc-outer)" strokeWidth="2.75" strokeLinecap="round" />

      <path d="M23.5 21.5A13 13 0 0 0 23.5 42.5" stroke="url(#sv-logo-arc)" strokeWidth="3.75" strokeLinecap="round" />
      <path d="M40.5 21.5A13 13 0 0 1 40.5 42.5" stroke="url(#sv-logo-arc)" strokeWidth="3.75" strokeLinecap="round" />

      <circle cx="32" cy="32" r="6" fill="#FFD39A" fillOpacity="0.45" />
      <circle cx="32" cy="32" r="4.2" fill="#FFF9F2" />
      <circle cx="30.8" cy="30.6" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}
