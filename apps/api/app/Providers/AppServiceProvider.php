<?php

namespace App\Providers;

use App\Support\Media\MediaScanner;
use App\Support\Media\NullScanner;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // une seule instance de tenancycontext par requete, c est le point
        // de convergence unique de l isolation multi-tenant
        $this->app->singleton(TenancyContext::class);

        // seam anticipe pour un vrai scanner antivirus en v2, voir
        // docs/decisions, nullscanner est la seule implementation au mvp
        $this->app->bind(MediaScanner::class, NullScanner::class);
    }

    public function boot(): void
    {
        $this->registerRateLimiters();

        // force https pour toute url generee (liens d email, urls signees),
        // independamment du proxy en amont, qui peut etre mal configure
        // corrige apres revue des checklists de lancement
        if ($this->app->environment("production")) {
            URL::forceScheme("https");
        }
    }

    // valeurs chiffrees decidees lors de la revue securite, jamais en dur
    // dans les controleurs, ajustables ici sans toucher a la logique metier
    private function registerRateLimiters(): void
    {
        RateLimiter::for("login", function (Request $request) {
            $key = strtolower((string) $request->input("email")) . "|" . $request->ip();

            return Limit::perMinute((int) env("THROTTLE_LOGIN_MAX_ATTEMPTS", 5))->by($key);
        });

        RateLimiter::for("password-reset", function (Request $request) {
            return Limit::perHour((int) env("THROTTLE_RESET_PASSWORD_MAX_ATTEMPTS", 3))
                ->by($request->ip());
        });

        RateLimiter::for("invitation", function (Request $request) {
            return Limit::perHour((int) env("THROTTLE_INVITATION_MAX_ATTEMPTS", 20))
                ->by(optional($request->user())->id ?: $request->ip());
        });

        RateLimiter::for("upload", function (Request $request) {
            return Limit::perHour((int) env("THROTTLE_UPLOAD_MAX_ATTEMPTS", 30))
                ->by(optional($request->user())->id ?: $request->ip());
        });

        // limite les demandes privacy publiques, oubli signale et corrige
        // avant la cloture du mvp, evite l abus d un formulaire sans
        // authentification requise
        RateLimiter::for("privacy-request", function (Request $request) {
            return Limit::perHour(5)->by($request->ip());
        });

        RateLimiter::for("api", function (Request $request) {
            return Limit::perMinute(120)->by(optional($request->user())->id ?: $request->ip());
        });
    }
}
