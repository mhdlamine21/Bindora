<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Nettoie les cookies orphelins generes precedemment par l ancien driver de session cookie.
 * 
 * L ancien driver generait des noms de cookies aleatoires de 40 caracteres (ID de session)
 * a chaque requete sans les ecraser, entrainant une inflation de l en-tete Cookie (> 65 Ko)
 * et declenchant l erreur HTTP 431 (Request Header Fields Too Large).
 * 
 * Ce middleware detecte ces cookies fantomes et envoie des en-tetes Set-Cookie avec Max-Age=0
 * pour forcer le navigateur du client a les supprimer definitivement.
 */
class PurgeLegacyCookies
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Analyse les cookies envoyes par le navigateur
        foreach ($request->cookies->keys() as $cookieName) {
            // Un cookie fantome de l ancien driver est une chaine alphanumerique exacte de 40 caracteres,
            // distincte des cookies legitimes (XSRF-TOKEN, bindora_session, remember_web_*)
            if (
                preg_match('/^[A-Za-z0-9]{40}$/', $cookieName) &&
                $cookieName !== config('session.cookie', 'bindora_session') &&
                $cookieName !== 'XSRF-TOKEN'
            ) {
                // Envoie l instruction d expiration immediate au navigateur
                $response->headers->setCookie(
                    cookie()->forget(
                        $cookieName,
                        config('session.path', '/'),
                        config('session.domain')
                    )
                );
            }
        }

        return $response;
    }
}

