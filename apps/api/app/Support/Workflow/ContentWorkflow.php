<?php

namespace App\Support\Workflow;

use App\Exceptions\Workflow\InvalidTransitionException;
use App\Exceptions\Workflow\UnauthorizedTransitionException;
use App\Models\Content;
use App\Models\Membership;
use App\Models\User;
use App\Models\WorkflowAction;

/**
 * Moteur de workflow éditorial de Bindora.
 * 
 * Responsabilité unique : valider si un changement d'état (transition)
 * est autorisé selon l'état actuel et le rôle de l'utilisateur au sein
 * de l'organisation tenant, puis appliquer la transition et consigner
 * l'action d'audit correspondante dans workflow_actions.
 *
 * Ce composant reste agnostique de l'éditeur riche (TipTap) et du système
 * de stockage des médias.
 */
class ContentWorkflow
{
    /**
     * Matrice déclarative des transitions d'états autorisées.
     * Clé niveau 1 : état de départ (from_status)
     * Clé niveau 2 : état cible (to_status)
     * Valeur : liste des rôles d'organisation habilités à déclencher la transition
     */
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

    /**
     * Vérifie de manière non bloquante si une transition est envisageable pour un utilisateur.
     * Utilisé notamment pour conditionner l'affichage des boutons d'action dans l'interface.
     *
     * @param Content $content Contenu faisant l'objet de la vérification
     * @param string $to État cible souhaité
     * @param User $user Utilisateur effectuant la tentative
     * @return bool Vrai si la transition est permise, faux sinon
     */
    public function canTransition(Content $content, string $to, User $user): bool
    {
        try {
            $this->guardTransition($content, $to, $user);

            return true;
        } catch (InvalidTransitionException|UnauthorizedTransitionException) {
            return false;
        }
    }

    /**
     * Applique une transition d'état au contenu, consigne l'historique et persiste les données.
     * Lève une exception distincte en cas d'état inconnu ou de droit insuffisant.
     *
     * @param Content $content Contenu à faire évoluer
     * @param string $to État cible
     * @param User $user Auteur de l'action
     * @param string|null $comment Note ou explication optionnelle pour l'équipe
     * @return Content Instance du contenu mise à jour
     * @throws InvalidTransitionException Si la transition n'existe pas dans le graphe d'états
     * @throws UnauthorizedTransitionException Si le rôle de l'utilisateur ne l'autorise pas
     */
    public function transition(Content $content, string $to, User $user, ?string $comment = null): Content
    {
        $this->guardTransition($content, $to, $user);

        $from = $content->status;

        $content->status = $to;

        // Définition de l'horodatage initial lors du premier passage en publication
        if ($to === "published" && $content->published_at === null) {
            $content->published_at = now();
        }

        $content->save();

        // Enregistrement immuable de l'événement de workflow pour l'audit et la traçabilité
        WorkflowAction::create([
            "content_id" => $content->id,
            "user_id" => $user->id,
            "from_status" => $from,
            "to_status" => $to,
            "comment" => $comment,
        ]);

        return $content;
    }

    /**
     * Valide les contraintes métier avant toute mutation d'état.
     *
     * @throws InvalidTransitionException
     * @throws UnauthorizedTransitionException
     */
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

    /**
     * Récupère le rôle effectif de l'utilisateur dans l'organisation rattachée au contenu.
     * Seules les adhésions déjà acceptées (accepted_at non nul) sont prises en compte.
     *
     * @param Content $content
     * @param User $user
     * @return string|null
     */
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
