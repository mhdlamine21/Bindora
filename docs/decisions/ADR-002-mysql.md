# ADR-002 - MySQL 8 comme base de donnees unique

## Contexte
Bindora est un cms relationnel avec des besoins de coherence forte (workflow, isolation
multi-tenant), pas de besoin documentaire ou de schema variable.

## Decision
MySQL 8, moteur InnoDB, encodage utf8mb4, collation utf8mb4_unicode_ci.

## Consequences
Contraintes, cles etrangeres et transactions natives. Redis complete MySQL pour le
cache, les files d attente et le rate limiting, jamais comme source de verite.

## Alternatives rejetees
NoSQL document : ecarte, le domaine est fortement relationnel (organisations, membres,
contenus, workflow).
