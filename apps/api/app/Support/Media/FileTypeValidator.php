<?php

namespace App\Support\Media;

// verifie le vrai type mime d un fichier en lisant ses premiers octets,
// jamais confiance au content-type envoye par le navigateur ni a
// l extension du nom de fichier original, exigence securite explicite
class FileTypeValidator
{
    // liste blanche stricte, exigence securite explicite du document
    private const ALLOWED_MIME_TYPES = [
        "image/jpeg" => ["jpg", "jpeg"],
        "image/png" => ["png"],
        "image/webp" => ["webp"],
        "application/pdf" => ["pdf"],
    ];

    public function detectRealMimeType(string $absolutePath): ?string
    {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $absolutePath);
        finfo_close($finfo);

        return $mimeType ?: null;
    }

    public function isAllowedMimeType(string $mimeType): bool
    {
        return array_key_exists($mimeType, self::ALLOWED_MIME_TYPES);
    }

    // extension coherente avec le vrai type mime detecte, protege contre
    // un fichier .php renomme en .jpg par exemple
    public function extensionMatchesMimeType(string $extension, string $mimeType): bool
    {
        $allowedExtensions = self::ALLOWED_MIME_TYPES[$mimeType] ?? [];

        return in_array(strtolower($extension), $allowedExtensions, true);
    }

    public function extensionForMimeType(string $mimeType): ?string
    {
        return self::ALLOWED_MIME_TYPES[$mimeType][0] ?? null;
    }
}
