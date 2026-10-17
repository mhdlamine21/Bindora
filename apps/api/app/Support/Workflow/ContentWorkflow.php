<?php

namespace App\Support\Workflow;

use App\Exceptions\Workflow\InvalidTransitionException;
use App\Exceptions\Workflow\UnauthorizedTransitionException;
use App\Models\Content;
use App\Models\Membership;
use App\Models\User;
use App\Models\WorkflowAction;

// responsabilite unique : decider si une transition d etat est autorisee
// et l executer, rien d autre, ne connait pas tiptap ni le stockage du
// contenu, un seul adaptateur donc pas d interface abstraite ici
// (principe 6 : un adaptateur = seam hypothetique, evite ici)
class ContentWorkflow
{
    // table de transitions declarative, seule source de verite des regles
    // ajouter un etat futur (ex traduction en v2) ne touche que ce tableau
    private const TRANSITIONS = [
        "draft" => [
            "in_review" => ["author", "editor", "organization_admin"],
        ],
        "in_review" => [
            "changes_requested" => ["reviewer", "organization_admin"],
            "approved" => ["reviewer", "organization_admin"],
        ],
        "changes_requested" => [
            "in_review" => ["author", "editor", "organization_admin"],
        ],
        "approved" => [
            "scheduled" => ["editor", "organization_admin"],
            "published" => ["editor", "organization_admin"],
        ],
        "scheduled" => [
            "published" => ["editor", "organization_admin", "system"],
        ],
        "published" => [
            "archived" => ["organization_admin"],
        ],
    ];

    public function canTransition(Content $content, string $to, User $user): bool
    {
        try {
            $this->guardTransition($content, $to, $user);

            return true;
        } catch (InvalidTransitionException|UnauthorizedTransitionException) {
            return false;
        }
    }

    // execute la transition, enregistre l action dans workflow_actions,
    // leve une exception distincte selon la cause d echec
    public function transition(Content $content, string $to, User $user, ?string $comment = null): Content
    {
        $this->guardTransition($content, $to, $user);

        $from = $content->status;

        $content->status = $to;

        if ($to === "published" && $content->published_at === null) {
            $content->published_at = now();
        }

        $content->save();

        WorkflowAction::create([
            "content_id" => $content->id,
            "user_id" => $user->id,
            "from_status" => $from,
            "to_status" => $to,
            "comment" => $comment,
        ]);

        return $content;
    }

    private function guardTransition(Content $content, string $to, User $user): void
    {
        $from = $content->status;

        $allowedRoles = self::TRANSITIONS[$from][$to] ?? null;

        if ($allowedRoles === null) {
            throw new InvalidTransitionException(
                "transition de {$from} vers {$to} non prevue"
            );
        }

        $role = $this->roleFor($content, $user);

        if (! in_array($role, $allowedRoles, true)) {
            throw new UnauthorizedTransitionException(
                "le role {$role} ne peut pas effectuer la transition {$from} vers {$to}"
            );
        }
    }

    private function roleFor(Content $content, User $user): ?string
    {
        $membership = Membership::query()
            ->where("organization_id", $content->organization_id)
            ->where("user_id", $user->id)
            ->whereNotNull("accepted_at")
            ->first();

        return $membership?->role;
    }
}
