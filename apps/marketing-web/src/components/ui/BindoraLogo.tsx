import React from "react";

interface BindoraLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Composant Logo officiel Bindora.
 * Adaptatif pour le mode clair et le mode sombre.
 * Lorsque vous fournirez votre logo personnalisé final,
 * remplacez simplement le SVG ci-dessous.
 */
export function BindoraLogo({
  className = "",
  showText = true,
  size = "md",
}: BindoraLogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Icône / Emblème vectoriel adapté clair/sombre */}
      <svg
        className={`${iconSizes[size]} shrink-0 transition-transform hover:scale-105`}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="blBgGradM" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="blPrimaryGradM" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="blAccentGradM" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Squircle de fond */}
        <rect
          x="4"
          y="4"
          width="120"
          height="120"
          rx="28"
          fill="url(#blBgGradM)"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Colonne vertébrale du B */}
        <rect x="36" y="32" width="14" height="64" rx="7" fill="url(#blPrimaryGradM)" />

        {/* Boucle supérieure */}
        <path
          d="M46 32 H74 C86 32 94 40 94 50 C94 60 86 66 74 66 H46"
          stroke="url(#blPrimaryGradM)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Boucle inférieure */}
        <path
          d="M46 66 H78 C90 66 98 74 98 84 C98 94 90 96 78 96 H46"
          stroke="url(#blAccentGradM)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Point central d'ancrage */}
        <circle cx="43" cy="66" r="6" fill="#F8FAFC" />
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
            Bindora
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-0.5">
            Content Platform
          </span>
        </div>
      )}
    </div>
  );
}
