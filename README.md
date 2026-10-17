# Bindora CMS

> "Create, review and publish with confidence."
> "Creez, validez et publiez vos contenus en confiance."

## Presentation

Bindora est une plateforme SaaS CMS hybride, collaborative, API-first et multi-tenant,
qui permet aux organisations de creer, relire, valider, programmer et publier leurs
contenus numeriques sans dependre constamment d un developpeur.

Projet portfolio realise en solo, sans deadline, priorite a la qualite du code et de la
documentation.

## Probleme resolu

Les petites organisations (ecoles, ONG, medias locaux, centres de formation) manquent
d un outil de publication collaborative simple qui impose une relecture avant publication,
tout en restant utilisable dans des contextes de connectivite instable.

## Fonctionnalites MVP

- Authentification complete (Sanctum, cookies HTTP-only, verification e-mail, reset password)
- Organisations multi-tenant avec isolation stricte des donnees
- Roles : organization_admin, editor, reviewer, author, translator, analyst
- Contenus : article, page, annonce, evenement
- Workflow editorial a 7 etats avec relecture obligatoire
- Gestion de medias securisee (MinIO, upload valide, url signees)
- Site public genere par organisation (sous domaine dedie)
- Dashboard, cookies et pages legales, privacy center

Voir `docs/architecture/overview.md` pour le detail complet et `docs/decisions/` pour les
choix techniques justifies.

## Stack

- Backend : Laravel 11, Sanctum, MySQL 8, Redis, Pest
- Frontend : Next.js (App Router), TypeScript strict, Tailwind CSS, Tiptap
- Infrastructure : Docker Compose, MinIO, VPS (Hetzner/DigitalOcean/OVH en production)

## Architecture

Monorepo, monolithe modulaire :

```
bindora/
  apps/
    admin-web/       back office next.js
    public-web/      site public genere par organisation (*.bindora.app)
    marketing-web/   site vitrine de bindora lui meme (bindora.app)
    api/             api laravel
  docs/            documentation complete
  infra/           docker et scripts
```

Voir le diagramme de composants dans `docs/diagrams/component-diagram.mmd`.

## Installation locale

Prerequis : Docker et Docker Compose installes.

```bash
git clone <url-du-repo> bindora
cd bindora
cp apps/api/.env.example apps/api/.env
docker compose up --build
```

L api sera disponible sur `http://localhost:8000`, l admin sur `http://localhost:3000`,
le site public sur `http://localhost:3001`, mailpit sur `http://localhost:8025`, la
console minio sur `http://localhost:9001`.

Pour tester le site public resolu par sous domaine en local, ajouter a `/etc/hosts`
(ou l equivalent Windows `C:\Windows\System32\drivers\etc\hosts`) :

```
127.0.0.1 admin.bindora.test
127.0.0.1 institut-demo-thies.bindora.test
127.0.0.1 association-jappo.bindora.test
```

L entree `admin.bindora.test` est necessaire (pas seulement `localhost:3000`) : la
session est scopee a `.bindora.test` (`SESSION_DOMAIN`), le cookie d authentification
ne serait pas transmis correctement a l api sur un hote `localhost` different.

Une fois les conteneurs demarres, initialiser la base de donnees :

```bash
docker compose exec api php artisan key:generate
docker compose exec api php artisan migrate --seed
```

## Variables d environnement

Voir `apps/api/.env.example`, entierement commente. Aucun secret reel n y figure.

## Comptes de demonstration

Crees par le seeder `OrganizationDemoSeeder` (a executer en phase 3) :

| Organisation | Role | E-mail |
|---|---|---|
| Institut Demo Thies | organization_admin | admin@institut-demo.test |
| Institut Demo Thies | editor | editeur@institut-demo.test |
| Association Jappo | organization_admin | admin@jappo.test |

## Commandes principales

```bash
docker compose exec api php artisan test          # tests backend pest
docker compose exec admin-web npm run test         # tests frontend
docker compose exec admin-web npx playwright test  # tests end to end
docker compose exec api ./vendor/bin/pint           # formatage php
```

## Tests

Couverture ciblee et non negociable sur : authentification, isolation multi-tenant,
workflow editorial, upload de medias. Voir `docs/security/security-model.md`.

## Securite

Voir `docs/security/security-model.md` et `docs/security/threat-model.md`.

## Roadmap

- MVP : voir ce document
- V2 : pwa, cache redis avance, traductions fr/wolof, temps reel, preview multi appareil
- V3 : assistant ia, webhooks, cles api, abonnements

Voir `docs/decisions/` pour l historique des choix.

## Points d attention connus (admin-web)

- Deplacement Kanban via menu deroulant accessible, pas de glisser-depose (choix
  assume, voir le code de `ContentCard.tsx`)
- Liste de contenus non paginee au dela de 20 elements par statut dans la vue Kanban
- Logo non integre (texte seul dans la sidebar et la navbar), favicon par defaut
  Next.js toujours en place sur les 3 apps frontend

## Limites connues

Projet portfolio realise par un etudiant en licence 3, seul. Les textes legaux sont des
modeles a faire valider par un juriste avant toute exploitation commerciale, voir
`docs/legal/LEGAL_REVIEW_REQUIRED.md`.

## Licence

MIT, voir `LICENSE`.

## Contribution

Voir `CONTRIBUTING.md`.
