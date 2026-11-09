<?php

use App\Http\Controllers\Api\V1\AcceptInvitationController;
use App\Http\Controllers\Api\V1\Auth\DeleteAccountController;
use App\Http\Controllers\Api\V1\Auth\EmailVerificationController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\Auth\ProfileController;
use App\Http\Controllers\Api\V1\Auth\RegisterController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ContentController;
use App\Http\Controllers\Api\V1\CookieConsentController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\MembershipController;
use App\Http\Controllers\Api\V1\OrganizationController;
use App\Http\Controllers\Api\V1\PrivacyRequestController;
use App\Http\Controllers\Api\V1\PublicContentController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Route;

// toutes les routes metier vivent sous /api/v1, jamais a la racine
// conformement a la decision de versionnage actee dans le grill
Route::prefix("v1")->group(function () {
    Route::get("/", function () {
        return response()->json([
            "status" => "ok",
            "service" => "bindora-api",
            "version" => "v1",
            "message" => "Bindora API REST opérationnelle.",
            "endpoints" => [
                "ping" => "/api/v1/ping",
                "auth_login" => "/api/v1/auth/login",
                "auth_register" => "/api/v1/auth/register",
                "public_contents" => "/api/v1/public/contents",
            ],
        ]);
    });

    Route::get("/ping", function () {
        return response()->json([
            "status" => "ok",
            "service" => "bindora-api",
        ]);
    });

    // acceptation d invitation, publique : l utilisateur invite n est pas
    // encore connecte, le jeton fait office de preuve, point manquant
    // depuis la phase 3 corrige ici
    Route::middleware("throttle:login")->post("/memberships/accept-invitation", AcceptInvitationController::class);

    // routes d authentification publiques, chacune limitee par un
    // rate limiter chiffre defini dans appserviceprovider
    Route::middleware("throttle:login")->post("/auth/login", LoginController::class);
    Route::post("/auth/register", RegisterController::class);
    Route::middleware("throttle:password-reset")->post(
        "/auth/forgot-password",
        [PasswordResetController::class, "sendResetLink"]
    );
    Route::middleware("throttle:password-reset")->post(
        "/auth/reset-password",
        [PasswordResetController::class, "reset"]
    );

    // routes authentifiees, protegees par le cookie sanctum
    Route::middleware("auth:sanctum")->group(function () {
        Route::post("/auth/logout", LogoutController::class);

        Route::get("/auth/verify-email/{id}/{hash}", [EmailVerificationController::class, "verify"])
            ->middleware("signed")
            ->name("verification.verify");

        Route::middleware("throttle:6,1")->post(
            "/auth/email/resend",
            [EmailVerificationController::class, "resend"]
        );

        Route::get("/me", function (\Illuminate\Http\Request $request) {
            return new UserResource($request->user());
        });
        Route::patch("/me", [ProfileController::class, "update"]);
        Route::put("/me/password", [ProfileController::class, "updatePassword"]);

        // suppression de compte (anonymisation), exigence du document
        // initial jamais exposee avant cette correction
        Route::delete("/me", DeleteAccountController::class);

        // creation d organisation, aucune organisation active requise
        // encore, c est cette route qui en cree une
        // email verifie obligatoire : faille corrigee apres revue, un compte
        // non confirme ne doit jamais pouvoir creer d organisation ni agir
        Route::middleware("verified")->post("/organizations", [OrganizationController::class, "store"]);
        Route::post("/organizations/switch", [OrganizationController::class, "switch"]);

        // routes necessitant une organisation active resolue en session
        // resolve.tenant court circuite la requete si aucune n est trouvee
        // email verifie obligatoire sur tout le groupe, meme correction
        Route::middleware(["resolve.tenant:session", "verified"])->group(function () {
            Route::patch("/organizations", [OrganizationController::class, "update"]);
            Route::delete("/organizations", [OrganizationController::class, "destroy"]);

            Route::get("/memberships", [MembershipController::class, "index"]);
            Route::middleware("throttle:invitation")->post(
                "/memberships/invite",
                [MembershipController::class, "invite"]
            );
            Route::patch("/memberships/{membership}/role", [MembershipController::class, "updateRole"]);
            Route::delete("/memberships/{membership}", [MembershipController::class, "remove"]);

            Route::get("/categories", [CategoryController::class, "index"]);
            Route::post("/categories", [CategoryController::class, "store"]);
            Route::delete("/categories/{category}", [CategoryController::class, "destroy"]);

            Route::get("/tags", [TagController::class, "index"]);
            Route::post("/tags", [TagController::class, "store"]);
            Route::delete("/tags/{tag}", [TagController::class, "destroy"]);

            Route::get("/contents", [ContentController::class, "index"]);
            Route::post("/contents", [ContentController::class, "store"]);
            Route::get("/contents/{content}", [ContentController::class, "show"]);
            Route::patch("/contents/{content}", [ContentController::class, "update"]);
            Route::delete("/contents/{content}", [ContentController::class, "destroy"]);
            Route::post("/contents/{content}/transition", [ContentController::class, "transition"]);
            Route::get("/contents/{content}/workflow-history", [ContentController::class, "workflowHistory"]);
            Route::post("/contents/bulk-transition", [ContentController::class, "bulkTransition"]);

            Route::get("/media", [MediaController::class, "index"]);
            Route::middleware("throttle:upload")->post("/media", [MediaController::class, "store"]);
            Route::delete("/media/{media}", [MediaController::class, "destroy"]);

            // privacy center, acces verifie par privacyrequestpolicy,
            // reserve aux organization_admin, exigence explicite du document
            Route::get("/privacy-requests", [PrivacyRequestController::class, "index"]);
            Route::patch(
                "/privacy-requests/{privacyRequest}/status",
                [PrivacyRequestController::class, "updateStatus"]
            );
        });
    });

    // media public servi directement par identifiant (images de couverture et articles)
    Route::get("/public/media/{id}", [PublicContentController::class, "media"])->whereNumber("id");

    // endpoints publics, aucune authentification requise, consommes par
    // public-web et les sites externes headless (ex: CodeZoneSN),
    // organisation resolue par sous-domaine ou en-tete X-Organization-Slug / ?org=
    Route::middleware("resolve.tenant:subdomain")->prefix("public")->group(function () {
        Route::get("/organization", [PublicContentController::class, "organization"]);
        Route::get("/contents", [PublicContentController::class, "index"]);
        Route::get("/contents/{slug}", [PublicContentController::class, "show"]);
        Route::get("/categories", [PublicContentController::class, "categories"]);
        Route::get("/tags", [PublicContentController::class, "tags"]);

        Route::post("/cookie-consents", [CookieConsentController::class, "store"]);
        Route::get("/cookie-consents/{token}", [CookieConsentController::class, "show"]);

        Route::middleware("throttle:privacy-request")->post(
            "/privacy-requests",
            [PrivacyRequestController::class, "store"]
        );
    });
});
