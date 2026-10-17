<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    // appele via le lien signe et temporaire envoye par e-mail
    // emailverificationrequest verifie deja la signature et l expiration
    public function verify(EmailVerificationRequest $request): JsonResponse
    {
        if ($request->user()->hasVerifiedEmail()) {
            return response()->json(["message" => "Adresse deja verifiee."]);
        }

        $request->fulfill();

        return response()->json(["message" => "Adresse e-mail verifiee avec succes."]);
    }

    // renvoie un nouvel e-mail de verification, limite par le rate limiter
    public function resend(Request $request): JsonResponse
    {
        if ($request->user()->hasVerifiedEmail()) {
            return response()->json(["message" => "Adresse deja verifiee."]);
        }

        $request->user()->sendEmailVerificationNotification();

        return response()->json(["message" => "Un nouvel e-mail de verification a ete envoye."]);
    }
}
