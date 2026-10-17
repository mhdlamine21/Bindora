<?php

namespace Database\Seeders;

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class OrganizationDemoSeeder extends Seeder
{
    // toutes les donnees ici sont fictives, aucune donnee personnelle
    // reelle, mot de passe factice identique pour simplifier la demo
    public function run(): void
    {
        $demoPassword = Hash::make("password-demo-2026");

        $institut = Organization::create([
            "name" => "Institut Demo Thies",
            "slug" => "institut-demo-thies",
            "sector" => "education",
            "timezone" => "Africa/Dakar",
        ]);

        $institutAdmin = User::create([
            "name" => "Admin Institut Demo",
            "email" => "admin@institut-demo.test",
            "password" => $demoPassword,
            "email_verified_at" => now(),
        ]);

        Membership::create([
            "organization_id" => $institut->id,
            "user_id" => $institutAdmin->id,
            "role" => "organization_admin",
            "accepted_at" => now(),
        ]);

        $institutEditor = User::create([
            "name" => "Editeur Institut Demo",
            "email" => "editeur@institut-demo.test",
            "password" => $demoPassword,
            "email_verified_at" => now(),
        ]);

        Membership::create([
            "organization_id" => $institut->id,
            "user_id" => $institutEditor->id,
            "role" => "editor",
            "accepted_at" => now(),
        ]);

        $jappo = Organization::create([
            "name" => "Association Jappo",
            "slug" => "association-jappo",
            "sector" => "ong",
            "timezone" => "Africa/Dakar",
        ]);

        $jappoAdmin = User::create([
            "name" => "Admin Jappo",
            "email" => "admin@jappo.test",
            "password" => $demoPassword,
            "email_verified_at" => now(),
        ]);

        Membership::create([
            "organization_id" => $jappo->id,
            "user_id" => $jappoAdmin->id,
            "role" => "organization_admin",
            "accepted_at" => now(),
        ]);
    }
}
