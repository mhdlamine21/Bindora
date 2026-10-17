<?php

return [
    "default" => env("FILESYSTEM_DISK", "minio"),

    "disks" => [
        // bucket prive, jamais d acces url direct, utilise pour tous
        // les medias non encore signes publiquement
        "minio" => [
            "driver" => "s3",
            "key" => env("MINIO_KEY"),
            "secret" => env("MINIO_SECRET"),
            "region" => env("MINIO_REGION", "us-east-1"),
            "bucket" => env("MINIO_BUCKET_PRIVATE", "bindora-media-private"),
            "endpoint" => env("MINIO_ENDPOINT"),
            "use_path_style_endpoint" => true,
            "visibility" => "private",
        ],

        // bucket public, uniquement pour les medias explicitement publies
        // avec alt_text renseigne, jamais par defaut
        "minio_public" => [
            "driver" => "s3",
            "key" => env("MINIO_KEY"),
            "secret" => env("MINIO_SECRET"),
            "region" => env("MINIO_REGION", "us-east-1"),
            "bucket" => env("MINIO_BUCKET_PUBLIC", "bindora-media-public"),
            "endpoint" => env("MINIO_ENDPOINT"),
            "use_path_style_endpoint" => true,
            "visibility" => "public",
        ],
    ],
];
