# ADR-006 - Module ContentWorkflow

## Contexte
Le workflow editorial a 7 etats avec des regles de role par transition ne doit pas
etre disperse dans le controleur de contenu.

## Decision
Une classe ContentWorkflow expose canTransition et transition, avec une table de
transitions declarative unique, independante du stockage du contenu.

## Consequences
Testable en php pur sans monter le contexte http. Ajouter un etat futur (ex traduction
en v2) ne touche qu un seul fichier.

## Alternatives rejetees
Logique inline dans le controleur : ecarte, rend les tests d acces interdit couteux a
ecrire et a maintenir.
