# ADR-005 - Module TenancyContext

## Contexte
Issu de la revue d architecture. Sans point d entree unique, chaque controleur devrait
verifier manuellement organization_id, avec un risque eleve d oubli.

## Decision
Un module TenancyContext resout l organisation active via une interface TenantResolver
a deux adaptateurs (SubdomainTenantResolver pour le site public, SessionTenantResolver
pour l admin), et garantit qu aucun controleur ne recoit jamais d organization_id non
verifie.

## Consequences
Isolation centralisee et testable a un seul endroit. Un controleur qui utilise
Tenant::current()->organization() n a jamais a gerer un cas nul.

## Alternatives rejetees
Verification manuelle par controleur : ecarte, source de bug de securite recurrente.
