<?php

return [
    "paths" => ["api/*", "sanctum/csrf-cookie"],
    "allowed_methods" => ["*"],

    // origine strictement limitee au domaine admin, conformement
    // a la decision de la revue securite, jamais de wildcard
    "allowed_origins" => [
        env("FRONTEND_ADMIN_URL", "http://admin.bindora.test:3000"),
    ],

    "allowed_origins_patterns" => [
        '#^https?://.*\.bindora\.(test|app)(:\d+)?$#',
    ],
    "allowed_headers" => ["*"],
    "exposed_headers" => [],
    "max_age" => 0,
    "supports_credentials" => true,
];
