<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    RateLimiter::clear("login");
});

it("bloque le login apres le nombre de tentatives configure", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);
    $max = (int) env("THROTTLE_LOGIN_MAX_ATTEMPTS", 5);

    for ($i = 0; $i < $max; $i++) {
        $this->postJson("/api/v1/auth/login", [
            "email" => $user->email,
            "password" => "mauvais-mot-de-passe",
        ])->assertUnprocessable();
    }

    // la tentative suivante, meme avec le bon mot de passe, doit etre bloquee
    $response = $this->postJson("/api/v1/auth/login", [
        "email" => $user->email,
        "password" => "MotDePasse2026",
    ]);

    $response->assertStatus(429);
});
