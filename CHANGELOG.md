# Changelog

Toutes les versions notables du projet sont documentees ici.

## [0.1.0] - MVP

### Ajoute
- Authentification complete (Sanctum, verification e-mail, reset password)
- Organisations multi-tenant avec isolation stricte (TenancyContext)
- Roles et permissions (organization_admin, editor, reviewer, author, translator, analyst)
- Workflow editorial a 7 etats (ContentWorkflow)
- Gestion de contenus (article, page, annonce, evenement)
- Upload de medias securise (verification mime reelle, stockage minio prive, url signees)
- Site public resolu par sous domaine, seo minimum, sitemap
- Cookies, privacy center et pages legales modeles
- 76 tests automatises backend (Pest), 10 scenarios E2E (Playwright)
- Documentation complete (architecture, securite, deploiement, decisions)

### Corrige (suite a revue de checklists de lancement)
- Email non verifie bloque desormais la creation d organisation et toute action
  necessitant une organisation active (middleware verified)
- HTTPS force cote applicatif en production (URL::forceScheme), pas seulement
  au niveau nginx, avec confiance au proxy pour X-Forwarded-Proto
- `composer audit` ajoute a la CI, seul `npm audit` etait present
- Dependabot configure (composer, npm des deux apps, docker, github actions)

### Limites connues
- Rendu complet du contenu Tiptap (json vers html sanitize) non encore implemente
  cote site public, seul l extrait est affiche
- Interface admin-web limitee a l authentification et au privacy center,
  la gestion de contenu complete arrive avec le design system (/design-ux-master)
- Cache Redis non active, prevu en v2
- Pages legales a faire valider par un juriste avant toute exploitation commerciale
