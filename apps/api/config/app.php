<?php

return [
    "name" => env("APP_NAME", "Bindora"),
    "env" => env("APP_ENV", "production"),
    "debug" => (bool) env("APP_DEBUG", false),
    "url" => env("APP_URL", "http://localhost"),
    "timezone" => env("APP_TIMEZONE", "UTC"),
    "locale" => "fr",
    "fallback_locale" => "en",
    "key" => env("APP_KEY"),
    "cipher" => "AES-256-CBC",

    // domaine racine utilise par subdomaintenantresolver pour extraire
    // le sous domaine de l organisation active sur le site public
    "root_domain" => env("APP_ROOT_DOMAIN", "bindora.test"),

    // en laravel 11 les providers du framework se chargent automatiquement
    // seuls les providers propres a l application vivent dans bootstrap/providers.php
    // une cle providers partielle ici bloquait le chargement du filesystemserviceprovider
];
