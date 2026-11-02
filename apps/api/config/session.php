<?php

return [
    "driver" => env("SESSION_DRIVER", "database"),
    "lifetime" => (int) env("SESSION_LIFETIME", 120),
    "expire_on_close" => false,
    "encrypt" => false,
    "files" => storage_path("framework/sessions"),
    "connection" => env("SESSION_CONNECTION"),
    "table" => "sessions",
    "store" => env("SESSION_STORE"),
    "lottery" => [2, 100],
    "cookie" => env("SESSION_COOKIE", "bindora_session"),
    "path" => "/",

    // domaine scope a .bindora.test en local et .bindora.app en production
    // decision actee lors de la revue securite pour partager le cookie
    // entre admin.bindora.app et api.bindora.app
    "domain" => env("SESSION_DOMAIN") ?: (
        isset($_SERVER["HTTP_HOST"]) && str_contains($_SERVER["HTTP_HOST"], ".bindora.test")
            ? "bindora.test"
            : null
    ),
    "secure" => (bool) env("SESSION_SECURE_COOKIE", false),
    "http_only" => true,
    "same_site" => env("SESSION_SAME_SITE", "lax"),
    "partitioned" => false,
];
