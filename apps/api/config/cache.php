<?php

return [
    "default" => env("CACHE_STORE", "redis"),

    "stores" => [
        "array" => ["driver" => "array"],
        "redis" => ["driver" => "redis", "connection" => "default"],
    ],

    "prefix" => env("CACHE_PREFIX", "bindora_cache"),
];
