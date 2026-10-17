"use client";

import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/States";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <ErrorState message="Une erreur est survenue. Reessayez dans un instant." />
      <Button onClick={reset} className="mt-4">
        Reessayer
      </Button>
    </section>
  );
}
