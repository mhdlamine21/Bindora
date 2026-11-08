<?php

return [
    "default" => env("CACHE_STORE", "redis") === "redis" && ! extension_loaded("redis")
        ? "file"
        : env("CACHE_STORE", "redis"),

    "stores" => [
        "array" => ["driver" => "array"],
        "file" => [
            "driver" => "file",
            "path" => storage_path("framework/cache/data"),
            "lock_path" => storage_path("framework/cache/data"),
        ],
        "redis" => ["driver" => "redis", "connection" => "default"],
    ],

    "prefix" => env("CACHE_PREFIX", "bindora_cache"),
];
