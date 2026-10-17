# Schema de base de donnees

Le modele conceptuel complet est disponible dans `docs/diagrams/mcd.mmd`.

Regles transverses appliquees a toutes les tables metier :
- colonne organization_id obligatoire, filtree automatiquement par le global scope
  BelongsToOrganization
- utf8mb4 / utf8mb4_unicode_ci / InnoDB sur toutes les tables
- cles etrangeres et contraintes d unicite explicites, par exemple
  UNIQUE(organization_id, slug) sur la table contents

Les migrations laravel detaillees sont ecrites au fil des phases 2 a 5 du plan
d execution, dans apps/api/database/migrations.
