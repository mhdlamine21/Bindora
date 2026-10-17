<?php

namespace App\Support\Media;

// implementation mvp, toujours vrai, remplacee par un vrai scanner
// clamav ou equivalent en v2 sans toucher au code appelant
class NullScanner implements MediaScanner
{
    public function isSafe(string $absolutePath): bool
    {
        return true;
    }
}
