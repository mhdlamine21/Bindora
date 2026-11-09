<?php

$extraOrigins = array_filter(
    array_map("trim", explode(",", (string) env("CORS_ALLOWED_ORIGINS", "")))
);

return [
    "paths" => ["api/*", "sanctum/csrf-cookie"],
    "allowed_methods" => ["*"],

    // origines autorisees : domaines bindora + origines externes configurees
    // (ex: site externe CodeZoneSN consommant l api headless publique)
    "allowed_origins" => array_values(array_unique(array_merge([
        env("FRONTEND_ADMIN_URL", "http://localhost:3000"),
        "http://admin.bindora.test:3000",
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3002",
    ], $extraOrigins))),

    "allowed_origins_patterns" => [
        '#^https?://.*\.bindora\.(test|app)(:\d+)?$#',
        '#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#',
        '#^https?://([a-z0-9-]+\.)?codezonesn\.(com|sn|test|local)(:\d+)?$#',
    ],
    "allowed_headers" => ["*"],
    "exposed_headers" => [],
    "max_age" => 0,
    "supports_credentials" => true,
];
