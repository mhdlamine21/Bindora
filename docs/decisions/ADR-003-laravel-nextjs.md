# ADR-003 - Laravel API + Next.js separes

## Contexte
Le projet requiert une architecture API-first robuste, modulaire et découplée.

## Decision
Backend Laravel expose une api rest versionnee /api/v1, consommee par deux applications
Next.js independantes (admin-web et public-web).

## Consequences
Separation claire des responsabilites, possibilite de deployer independamment chaque
partie plus tard. Necessite une gestion rigoureuse de cors et des cookies sanctum entre
domaines.

## Alternatives rejetees
Laravel avec Blade/Inertia : ecarte, car moins adapte au cloisonnement strict de l API et
a l independance de deploiement des applications frontends.
