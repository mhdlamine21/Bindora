<?php

use App\Models\Content;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use App\Support\Workflow\ContentWorkflow;

function makeContentWithRole(string $role, string $status = "draft"): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create();

    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => $role,
    ]);

    $content = Content::factory()->status($status)->create([
        "organization_id" => $organization->id,
        "author_id" => $user->id,
    ]);

    return [$content, $user];
}

it("permet a un author de soumettre un brouillon en relecture", function () {
    [$content, $user] = makeContentWithRole("author", "draft");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "in_review", $user);

    expect($result->status)->toBe("in_review");
});

it("empeche un author de publier directement", function () {
    [$content, $user] = makeContentWithRole("author", "approved");
    $workflow = new ContentWorkflow();

    expect($workflow->canTransition($content, "published", $user))->toBeFalse();
});

it("leve unauthorizedtransitionexception si un author tente de publier", function () {
    [$content, $user] = makeContentWithRole("author", "approved");
    $workflow = new ContentWorkflow();

    expect(fn () => $workflow->transition($content, "published", $user))
        ->toThrow(\App\Exceptions\Workflow\UnauthorizedTransitionException::class);
});

it("permet a un reviewer de demander des modifications", function () {
    [$content, $user] = makeContentWithRole("reviewer", "in_review");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "changes_requested", $user);

    expect($result->status)->toBe("changes_requested");
});

it("permet a un reviewer d approuver un contenu", function () {
    [$content, $user] = makeContentWithRole("reviewer", "in_review");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "approved", $user);

    expect($result->status)->toBe("approved");
});

it("permet a un author de resoumettre apres des modifications demandees", function () {
    [$content, $user] = makeContentWithRole("author", "changes_requested");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "in_review", $user);

    expect($result->status)->toBe("in_review");
});

it("permet a un editor de programmer un contenu approuve", function () {
    [$content, $user] = makeContentWithRole("editor", "approved");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "scheduled", $user);

    expect($result->status)->toBe("scheduled");
});

it("permet a un editor de publier immediatement un contenu approuve", function () {
    [$content, $user] = makeContentWithRole("editor", "approved");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "published", $user);

    expect($result->status)->toBe("published");
    expect($result->published_at)->not->toBeNull();
});

it("permet a organization_admin d archiver un contenu publie", function () {
    [$content, $user] = makeContentWithRole("organization_admin", "published");
    $workflow = new ContentWorkflow();

    $result = $workflow->transition($content, "archived", $user);

    expect($result->status)->toBe("archived");
});

it("empeche un editor d archiver, reserve a organization_admin", function () {
    [$content, $user] = makeContentWithRole("editor", "published");
    $workflow = new ContentWorkflow();

    expect($workflow->canTransition($content, "archived", $user))->toBeFalse();
});

it("rejette une transition non prevue dans la table", function () {
    [$content, $user] = makeContentWithRole("organization_admin", "draft");
    $workflow = new ContentWorkflow();

    expect(fn () => $workflow->transition($content, "published", $user))
        ->toThrow(\App\Exceptions\Workflow\InvalidTransitionException::class);
});

it("enregistre une action de workflow a chaque transition", function () {
    [$content, $user] = makeContentWithRole("author", "draft");
    $workflow = new ContentWorkflow();

    $workflow->transition($content, "in_review", $user, "premiere version pour relecture");

    $this->assertDatabaseHas("workflow_actions", [
        "content_id" => $content->id,
        "from_status" => "draft",
        "to_status" => "in_review",
        "comment" => "premiere version pour relecture",
    ]);
});
