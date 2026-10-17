<?php

namespace App\Support\Media;

// seam anticipe pour un futur scanner antivirus (clamav ou equivalent) en v2
// legitime car explicitement demande par le document, pas une sur ingenierie
// une seule implementation au mvp : nullscanner, qui ne fait rien
interface MediaScanner
{
    // retourne true si le fichier est considere sain, false s il doit
    // etre rejete, ne leve jamais d exception pour un fichier suspect
    public function isSafe(string $absolutePath): bool;
}
