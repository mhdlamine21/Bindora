import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "light";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
}

interface ButtonAsLink extends ButtonBaseProps {
  href: string;
  onClick?: never;
}

interface ButtonAsButton extends ButtonBaseProps {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}

type ButtonProps = ButtonAsLink | ButtonAsButton;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#3730A3] hover:bg-[#2E2A87] text-white shadow-sm hover:shadow active:scale-[0.99] font-medium border border-transparent",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-400 shadow-sm active:scale-[0.99] font-medium",
  ghost:
    "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
  light:
    "bg-white text-slate-950 hover:bg-slate-100 shadow-md hover:shadow-lg font-semibold border border-transparent active:scale-[0.99]",
};

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer select-none";

// un seul composant pour les deux usages (lien de navigation ou action),
// evite de dupliquer les styles entre next/link et un vrai bouton
export function Button(props: ButtonProps) {
  const { variant = "primary", className, children } = props;
  const styles = cn(baseStyles, variantStyles[variant], className);

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={styles}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;

  return (
    <button
      type={buttonProps.type ?? "button"}
      onClick={buttonProps.onClick}
      disabled={buttonProps.disabled}
      className={styles}
    >
      {children}
    </button>
  );
}
