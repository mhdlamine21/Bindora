<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . "/../routes/web.php",
        api: __DIR__ . "/../routes/api.php",
        commands: __DIR__ . "/../routes/console.php",
        health: "/up",
    )
    ->withMiddleware(function (Middleware $middleware) {
        // groupe api complet, dans l ordre exact requis par tenancycontext
        // sanctum en premier pour authentifier, puis resolvetenant pour determiner
        // l organisation active, jamais l inverse
        // startsession et addqueuedcookiestoresponse sont necessaires car
        // l authentification par cookie sanctum repose sur une session php
        // fait confiance au reverse proxy nginx pour x-forwarded-proto,
        // sans cela laravel ne detecte jamais que la requete est en https
        // derriere le proxy, corrige avec le forcage https
        $middleware->trustProxies(at: "*");

        $middleware->api(prepend: [
            \Illuminate\Cookie\Middleware\EncryptCookies::class,
            \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
            \Illuminate\Session\Middleware\StartSession::class,
            \App\Http\Middleware\PurgeLegacyCookies::class,
        ]);

        $middleware->validateCsrfTokens(except: [
            "api/v1/auth/register",
            "api/v1/auth/login",
            "api/v1/auth/forgot-password",
            "api/v1/auth/reset-password",
            "api/v1/memberships/accept-invitation",
            "api/v1/public/*",
        ]);

        $middleware->alias([
            "resolve.tenant" => \App\Http\Middleware\ResolveTenant::class,
        ]);

        // resolvetenant doit s executer avant substitutebindings
        // sans cela, le route model binding implicite (par exemple {membership})
        // se resout avant que tenancycontext ait son organisation active, et le
        // global scope belongstoorganizationscope ne filtre pas encore correctement
        // corrige suite a validation reelle des tests d isolation cross tenant
        $middleware->priority([
            \Illuminate\Cookie\Middleware\EncryptCookies::class,
            \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
            \Illuminate\Session\Middleware\StartSession::class,
            \App\Http\Middleware\PurgeLegacyCookies::class,
            \Illuminate\Auth\Middleware\Authenticate::class,
            \App\Http\Middleware\ResolveTenant::class,
            \Illuminate\Routing\Middleware\SubstituteBindings::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // les exceptions tenancy sont mappees vers des reponses http coherentes
        // dans app/exceptions/tenancy, jamais de stack trace exposee en production
    })->create();
