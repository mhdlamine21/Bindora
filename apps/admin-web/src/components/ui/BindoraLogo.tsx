import React from "react";

interface BindoraLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  mono?: boolean;
}

export function BindoraLogo({
  className = "",
  showText = true,
  size = "md",
  mono = false,
}: BindoraLogoProps) {
  const iconSizes = {
    sm: "h-7 w-7",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Emblème officiel Bindora adaptatif */}
      <div
        className={`${iconSizes[size]} shrink-0 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs transition-transform hover:scale-105 p-1`}
      >
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full"
          fill="none"
          role="img"
          aria-label="Logo Bindora"
        >
          {mono ? (
            <>
              <path
                d="M 18 14 C 38 14 38 27 26 29"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                d="M 26 29 C 15 31 15 42 29 50"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M 18 14 C 38 14 38 27 26 29"
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                className="stroke-[#3730A3] dark:stroke-indigo-400 transition-colors"
              />
              <path
                d="M 26 29 C 15 31 15 42 29 50"
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                className="stroke-[#059669] dark:stroke-emerald-400 transition-colors"
              />
            </>
          )}
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
            Bindora
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-0.5">
            CMS Studio
          </span>
        </div>
      )}
    </div>
  );
}
