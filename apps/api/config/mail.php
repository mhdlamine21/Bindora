<?php

return [
    "default" => env("MAIL_MAILER", "smtp"),

    "mailers" => [
        "smtp" => [
            "transport" => "smtp",
            "host" => env("MAIL_HOST", "mailpit"),
            "port" => env("MAIL_PORT", 1025),
            "encryption" => env("MAIL_ENCRYPTION"),
            "username" => env("MAIL_USERNAME"),
            "password" => env("MAIL_PASSWORD"),
        ],
        "array" => ["transport" => "array"],
    ],

    "from" => [
        "address" => env("MAIL_FROM_ADDRESS", "noreply@bindora.test"),
        "name" => env("MAIL_FROM_NAME", "Bindora"),
    ],
];
