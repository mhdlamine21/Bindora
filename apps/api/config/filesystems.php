<?php

$useLocalDisk = env("FILESYSTEM_DISK", "minio") === "local"
    || empty(env("MINIO_ENDPOINT"))
    || ! class_exists(\League\Flysystem\AwsS3V3\AwsS3V3Adapter::class);

return [
    "default" => env("FILESYSTEM_DISK", "minio"),

    "disks" => [
        "local" => [
            "driver" => "local",
            "root" => storage_path("app/private"),
            "serve" => true,
            "throw" => false,
        ],

        // bucket prive, jamais d acces url direct, utilise pour tous
        // les medias non encore signes publiquement
        // bascule automatiquement sur le stockage local si minio n est pas configure
        "minio" => $useLocalDisk ? [
            "driver" => "local",
            "root" => storage_path("app/minio-private"),
            "visibility" => "private",
            "serve" => true,
            "throw" => false,
        ] : [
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
        "minio_public" => $useLocalDisk ? [
            "driver" => "local",
            "root" => storage_path("app/minio-public"),
            "visibility" => "public",
            "serve" => true,
            "throw" => false,
        ] : [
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
