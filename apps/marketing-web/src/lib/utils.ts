import { type ClassValue, clsx } from "clsx";

// fusionne des classes conditionnelles, utilitaire standard reutilise
// partout dans les composants pour eviter les chaines de classes fragiles
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
