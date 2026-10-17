"use client";

import { cloneElement, useId, useState } from "react";

interface TooltipProps {
  content: string;
  children: React.ReactElement;
}

// apparait au focus clavier autant qu au survol souris, un tooltip qui
// ne reagit qu au hover exclut les utilisateurs au clavier
export function Tooltip({ content, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {cloneElement(children, { "aria-describedby": id } as Record<string, unknown>)}
      {visible && (
        <span
          id={id}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[220px] -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-xs text-white shadow-[var(--shadow-medium)]"
        >
          {content}
        </span>
      )}
    </span>
  );
}
