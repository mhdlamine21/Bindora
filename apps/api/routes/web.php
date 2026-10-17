<?php

use Illuminate\Support\Facades\Route;

// aucune vue web servie par laravel, l api est consommee uniquement
// par les deux applications next.js, cette route sert juste de sonde
Route::get("/", function () {
    return response()->json(["service" => "bindora-api", "docs" => "/api/v1"]);
});
