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
        <linearGradient id="sv-logo-tile" x1="12" y1="6" x2="54" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F07D42" />
          <stop offset="52%" stopColor="#C8552D" />
          <stop offset="100%" stopColor="#7D2812" />
        </linearGradient>
        <radialGradient id="sv-logo-glow" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor="#FFF0CC" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#FF9E5E" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FF9E5E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sv-logo-rim" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFEAD2" stopOpacity="0.5" />
          <stop offset="45%" stopColor="#FFEAD2" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#5A190A" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="sv-logo-gold" x1="32" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBF5" />
          <stop offset="50%" stopColor="#FFE0B5" />
          <stop offset="100%" stopColor="#FFD09B" />
        </linearGradient>
        <radialGradient id="sv-logo-bindu" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FFF1DC" />
          <stop offset="100%" stopColor="#FFCB8E" />
        </radialGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill="url(#sv-logo-tile)" />
      <rect x="1" y="1" width="62" height="62" rx="15" stroke="url(#sv-logo-rim)" strokeWidth="1.5" />
      <circle cx="32" cy="31" r="26" fill="url(#sv-logo-glow)" />

      {/* Outer Nada wave arcs with subtle ambient pulse */}
      <g>
        <animate attributeName="opacity" values="0.55;0.9;0.55" dur="3.4s" begin="0.4s" repeatCount="indefinite" />
        <path d="M14.5 16.5C9.2 23.2 9.2 40.8 14.5 47.5" stroke="#FFE3C2" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M49.5 16.5C54.8 23.2 54.8 40.8 49.5 47.5" stroke="#FFE3C2" strokeWidth="3.2" strokeLinecap="round" />
      </g>

      {/* Inner Samvaad dialogue arcs */}
      <path d="M22.5 21C18.2 26.2 18.2 37.8 22.5 43" stroke="url(#sv-logo-gold)" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M41.5 21C45.8 26.2 45.8 37.8 41.5 43" stroke="url(#sv-logo-gold)" strokeWidth="4.6" strokeLinecap="round" />

      {/* Padma (lotus) diamond crowns */}
      <path d="M32 10L34.4 15.2L32 18.5L29.6 15.2L32 10Z" fill="#FFE7C4" fillOpacity="0.92" />
      <path d="M32 54L34.4 48.8L32 45.5L29.6 48.8L32 54Z" fill="#FFE7C4" fillOpacity="0.92" />

      {/* Glowing Bindu core with gentle breathing halo */}
      <circle cx="32" cy="32" r="8.5" fill="#FFCA85" fillOpacity="0.28">
        <animate attributeName="r" values="7.5;10.5;7.5" dur="3.4s" repeatCount="indefinite" />
        <animate attributeName="fill-opacity" values="0.2;0.42;0.2" dur="3.4s" repeatCount="indefinite" />
      </circle>
      <circle cx="32" cy="32" r="5.6" fill="url(#sv-logo-bindu)" />
    </svg>
  );
}
