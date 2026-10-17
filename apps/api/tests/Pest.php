<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// tous les tests feature/unit utilisent testcase et rafraichissent la base
// entre chaque test, aucune donnee ne persiste d un test a l autre
uses(TestCase::class, RefreshDatabase::class)->in("Feature", "Unit");
