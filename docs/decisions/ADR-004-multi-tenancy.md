# ADR-004 - Multi-tenancy shared database / shared schema

## Contexte
Bindora heberge plusieurs organisations sur la meme instance, avec un besoin
d isolation stricte des donnees.

## Decision
Une seule base MySQL, isolation par colonne organization_id sur chaque table metier,
appliquee automatiquement via un global scope eloquent.

## Consequences
Cout d infrastructure faible (un seul serveur de base de donnees), mais risque de
fuite de donnees si l isolation est contournee. Voir ADR-005 pour le mecanisme exact.

## Alternatives rejetees
Base de donnees par tenant : ecarte, complexite operationnelle disproportionnee pour un
nombre d organisations attendu faible au mvp.
