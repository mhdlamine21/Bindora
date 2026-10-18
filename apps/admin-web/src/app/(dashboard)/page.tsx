"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileEdit, Eye, CheckCircle2 } from "lucide-react";
import { contentsApi, ApiError } from "@/lib/api-client";
import { MetricCard } from "@/components/ui/MetricCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";

interface Counts {
  draft: number;
  in_review: number;
  published: number;
}

type DashboardState =
  | { kind: "loading" }
  | { kind: "no-organization" }
  | { kind: "error" }
  | { kind: "ready"; counts: Counts };

export default function DashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<DashboardState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function loadCounts() {
      try {
        const [draft, inReview, published] = await Promise.all([
          contentsApi.list({ status: "draft" }),
          contentsApi.list({ status: "in_review" }),
          contentsApi.list({ status: "published" }),
        ]);

        if (cancelled) return;

        setState({
          kind: "ready",
          counts: {
            draft: draft.meta.total,
            in_review: inReview.meta.total,
            published: published.meta.total,
          },
        });
      } catch (error) {
        if (cancelled) return;

        // aucune organisation active : resolvetenant renvoie 404,
        // distingue ce cas d une vraie erreur pour guider l utilisateur
        if (error instanceof ApiError && error.status === 404) {
          setState({ kind: "no-organization" });
          router.replace("/onboarding");
        } else {
          setState({ kind: "error" });
        }
      }
    }

    loadCounts();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state.kind === "loading") {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }

  if (state.kind === "no-organization") {
    return (
      <EmptyState
        message="Vous n appartenez a aucune organisation pour le moment."
        action={
          <Button href="/onboarding" className="mt-2">
            Creer mon organisation
          </Button>
        }
      />
    );
  }

  if (state.kind === "error") {
    return <ErrorState message="Impossible de charger le tableau de bord. Reessayez dans un instant." />;
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-medium text-ink">Tableau de bord</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Brouillons"
          value={state.counts.draft}
          href="/contents?status=draft"
          icon={FileEdit}
        />
        <MetricCard
          label="En relecture"
          value={state.counts.in_review}
          href="/contents?status=in_review"
          icon={Eye}
        />
        <MetricCard
          label="Publies"
          value={state.counts.published}
          href="/contents?status=published"
          icon={CheckCircle2}
        />
      </div>
    </div>
  );
}
