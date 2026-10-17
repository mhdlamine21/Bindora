# ADR-003 - Laravel API + Next.js separes

## Contexte
Le projet doit demontrer une architecture api-first tout en restant simple a comprendre.

## Decision
Backend Laravel expose une api rest versionnee /api/v1, consommee par deux applications
Next.js independantes (admin-web et public-web).

## Consequences
Separation claire des responsabilites, possibilite de deployer independamment chaque
partie plus tard. Necessite une gestion rigoureuse de cors et des cookies sanctum entre
domaines.

## Alternatives rejetees
Laravel avec Blade/Inertia : ecarte, moins demonstratif d une architecture api-first
pour un portfolio.
