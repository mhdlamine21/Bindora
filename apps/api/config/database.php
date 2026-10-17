<?php

return [
    "default" => env("DB_CONNECTION", "mysql"),

    "connections" => [
        // utilisee uniquement par les tests, en memoire, jamais en developpement
        // ou production, voir phpunit.xml qui force db_connection=sqlite
        "sqlite" => [
            "driver" => "sqlite",
            "database" => env("DB_DATABASE", database_path("database.sqlite")),
            "prefix" => "",
            "foreign_key_constraints" => true,
        ],

        "mysql" => [
            "driver" => "mysql",
            "host" => env("DB_HOST", "127.0.0.1"),
            "port" => env("DB_PORT", "3306"),
            "database" => env("DB_DATABASE", "bindora"),
            "username" => env("DB_USERNAME", "bindora"),
            "password" => env("DB_PASSWORD", ""),
            "charset" => "utf8mb4",
            "collation" => "utf8mb4_unicode_ci",
            "engine" => "InnoDB",
            "strict" => true,
        ],
    ],

    "redis" => [
        "default" => [
            "host" => env("REDIS_HOST", "127.0.0.1"),
            "password" => env("REDIS_PASSWORD"),
            "port" => env("REDIS_PORT", "6379"),
        ],
    ],
];
