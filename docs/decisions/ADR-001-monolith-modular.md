# ADR-001 - Monolithe modulaire plutot que microservices

## Contexte
Bindora doit rester realisable et explicable par un developpeur de niveau licence 3,
sans equipe dediee a l exploitation d une infrastructure distribuee.

## Decision
Le projet adopte un monolithe modulaire : une seule application laravel decoupee en
modules internes clairs (auth, tenancy, content, workflow, media), plutot que des
microservices independants.

## Consequences
Deploiement simple sur un seul vps, pas de complexite reseau inter services, pas de
coherence distribuee a gerer. La limite est une scalabilite horizontale plus manuelle,
acceptable a l echelle visee par ce projet.

## Alternatives rejetees
Microservices : ecarte, complexite operationnelle disproportionnee pour un projet solo.
