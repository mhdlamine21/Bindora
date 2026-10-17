<?php

return [
    // domaines statefuls autorises a s authentifier par cookie
    // uniquement admin.bindora.test en local, admin.bindora.app en production
    // decision actee lors de la revue securite : jamais les sous domaines publics
    "stateful" => explode(",", env(
        "SANCTUM_STATEFUL_DOMAINS",
        "admin.bindora.test,admin.bindora.test:3000,api.bindora.test,api.bindora.test:8000,localhost,localhost:3000,*.bindora.test,*.bindora.test:*"
    )),

    "guard" => ["web"],

    "expiration" => null,

    "middleware" => [
        "verify_csrf_token" => Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class,
        "encrypt_cookies" => Illuminate\Cookie\Middleware\EncryptCookies::class,
    ],
];
