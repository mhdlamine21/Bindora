<?php

use App\Models\User;

it("anonymise un compte sans le supprimer physiquement", function () {
    $user = User::factory()->create(["email" => "reelle@institut-demo.test"]);
    $userId = $user->id;

    $user->anonymize();

    $this->assertDatabaseHas("users", ["id" => $userId]);
    $this->assertDatabaseMissing("users", ["email" => "reelle@institut-demo.test"]);

    $fresh = User::find($userId);
    expect($fresh->isAnonymized())->toBeTrue();
    expect($fresh->is_active)->toBeFalse();
});

it("revoque tous les tokens d acces lors de l anonymisation", function () {
    $user = User::factory()->create();
    $user->createToken("session-test");

    expect($user->tokens()->count())->toBe(1);

    $user->anonymize();

    expect($user->tokens()->count())->toBe(0);
});
