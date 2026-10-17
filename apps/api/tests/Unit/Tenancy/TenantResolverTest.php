<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use App\Support\Tenancy\SessionTenantResolver;
use App\Support\Tenancy\SubdomainTenantResolver;
use Illuminate\Http\Request;

it("resout l organisation a partir du sous domaine", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);

    $request = Request::create("http://institut-demo-thies.bindora.test/api/v1/ping");
    $resolver = new SubdomainTenantResolver("bindora.test");

    $resolved = $resolver->resolve($request);

    expect($resolved)->not->toBeNull();
    expect($resolved->id)->toBe($organization->id);
});

it("retourne null si le sous domaine ne correspond a aucune organisation", function () {
    $request = Request::create("http://inexistante.bindora.test/api/v1/ping");
    $resolver = new SubdomainTenantResolver("bindora.test");

    expect($resolver->resolve($request))->toBeNull();
});

it("retourne null pour le domaine admin, jamais traite comme un slug", function () {
    $request = Request::create("http://admin.bindora.test/api/v1/ping");
    $resolver = new SubdomainTenantResolver("bindora.test");

    expect($resolver->resolve($request))->toBeNull();
});

it("resout l organisation active depuis la session", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
    ]);

    $request = Request::create("http://admin.bindora.test/api/v1/me");
    $request->setLaravelSession(app("session.store"));
    $request->session()->put("active_organization_id", $organization->id);
    $request->setUserResolver(fn () => $user);

    $resolver = new SessionTenantResolver();
    $resolved = $resolver->resolve($request);

    expect($resolved->id)->toBe($organization->id);
});

it("retourne null en session si l utilisateur n est pas authentifie", function () {
    $request = Request::create("http://admin.bindora.test/api/v1/me");
    $request->setLaravelSession(app("session.store"));
    $request->setUserResolver(fn () => null);

    $resolver = new SessionTenantResolver();

    expect($resolver->resolve($request))->toBeNull();
});
