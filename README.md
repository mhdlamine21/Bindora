# Bindora CMS - Studio & Plateforme SaaS Multi-Tenant

<p align="center">
  <img src="apps/admin-web/public/bindora-logo.svg" alt="Bindora CMS Logo" width="340" />
</p>

<p align="center">
  <em>"Create, review and publish with confidence."</em><br />
  <em>"Créez, validez et publiez vos contenus en toute confiance."</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-blue?style=flat-square&logo=githubactions&logoColor=white" alt="CI/CD" />
  <img src="https://img.shields.io/badge/Backend-Laravel%2011%20%7C%20Sanctum-red?style=flat-square&logo=laravel&logoColor=white" alt="Laravel 11" />
  <img src="https://img.shields.io/badge/Frontend-Next.js%2016%20%7C%20React%2019-black?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4%20%7C%20Dark%20Mode-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Tests-Pest%20PHP%20%2B%20Playwright%20E2E-emerald?style=flat-square&logo=pest&logoColor=white" alt="Tests" />
  <img src="https://img.shields.io/badge/Storage-AWS%20S3%20%2F%20MinIO-orange?style=flat-square&logo=amazons3&logoColor=white" alt="MinIO S3" />
  <img src="https://img.shields.io/badge/Conformit%C3%A9-RGPD%20%26%20Loi%202008--12-indigo?style=flat-square" alt="RGPD" />
  <img src="https://img.shields.io/badge/Licence-MIT-green?style=flat-square" alt="License" />
</p>

---

## 📌 Présentation du Projet

**Bindora** est une plateforme SaaS CMS hybride, collaborative, API-first et multi-tenant. Elle permet à la fois :
1. **Aux organisations (écoles, PME, ONG, associations, médias locaux) :** de disposer d un portail public clé-en-main, responsive et conforme RGPD, administrable sans aucune compétence technique.
2. **Aux développeurs et créateurs de contenu :** d utiliser Bindora comme **CMS Headless** pour administrer leurs blogs ou sites sur-mesure (ex: le blog de **CodeZoneSN**) via une API REST JSON v1 sécurisée, un éditeur de blocs riche et un workflow de relecture strict, sans toucher au code ni redéployer leur frontend.

Projet d ingénierie logicielle conçu avec les plus hauts standards de l industrie :
- **Architecture Monorepo :** Séparation claire entre l API REST Backend (`apps/api`), le back-office d administration (`apps/admin-web`), le portail public multi-tenant (`apps/public-web`) et le site vitrine (`apps/marketing-web`).
- **UI & Expérience Éditoriale Modernes :** Studio d administration inspiré de **WordPress Gutenberg** et **Shopify Polaris** (en-tête dynamique, barre de recherche universelle, brouillon rapide en 1 clic, badges d état, gestion de catégories/tags et **Mode Sombre** natif persistant).
- **Mode Headless & Intégration Externe :** Consommation des contenus publiés depuis n importe quel frontend externe grâce à la résolution par en-tête `X-Organization-Slug` ou paramètre `?org=`, sans configuration DNS sous-domaine requise.
- **Identité Visuelle & Icônes SVG :** Logo et icônes vectoriels SVG haute résolution intégrés pour la navigation et l onglet de navigateur.
- **Gouvernance & Sécurité :** Workflow éditorial rigoureux à 7 états avec relecture obligatoire, cookies HTTP-only Sanctum et isolation logique étanche des données.
- **Conformité Juridique :** Conformité RGPD (UE 2016/679) et Loi 2008-12 (Sénégal), bandeau cookies transparent sans traceurs publicitaires et CGU complètes.

---

## 🏗️ Architecture Technique

```
bindora/
├── apps/
│   ├── admin-web/       # Studio d'administration Next.js 16 (React 19, Tailwind v4, Mode Sombre)
│   ├── public-web/      # Portails publics résolus par sous-domaine (*.bindora.app)
│   ├── marketing-web/   # Site vitrine institutionnel et présentation produit
│   └── api/             # API REST Laravel 11, Sanctum, MySQL 8, Redis, Pest
├── docs/
│   ├── architecture/    # Schémas et roadmap de scalabilité
│   ├── decisions/       # Architecture Decision Records (ADR-001 à ADR-007)
│   ├── diagrams/        # Diagrammes d'architecture Mermaid (MCD, composants, flux)
│   └── legal/           # Audit de conformité juridique et RGPD
├── infra/
│   ├── docker/          # Dockerfiles de dev et multi-stage prod, configurations Nginx
│   ├── jenkins/         # Jenkinsfile d'entreprise pour intégration continue
│   └── scripts/         # Scripts automatisés de sauvegarde (backup.sh) et restauration (restore.sh)
└── .github/workflows/   # Pipelines CI/CD GitHub Actions (Lint, Tests, Build, Deploy)
```

---

## ⚡ Démarrage Rapide (Développement Local)

**Prérequis :** Docker et Docker Compose installés.

```bash
# 1. Cloner le projet
git clone https://github.com/votre-nom/bindora.git
cd bindora

# 2. Configurer les variables d'environnement
cp apps/api/.env.example apps/api/.env

# 3. Démarrer l'ensemble des conteneurs
docker compose up -d --build

# 4. Initialiser la base de données et les seeders de démonstration
docker compose exec api php artisan key:generate
docker compose exec api php artisan migrate --seed
```

Pour tester la résolution par sous-domaine local, ajoutez à votre fichier `hosts` (`/etc/hosts` sous Linux/Mac ou `C:\Windows\System32\drivers\etc\hosts` sous Windows) :
```
127.0.0.1 admin.bindora.test
127.0.0.1 institut-demo-thies.bindora.test
127.0.0.1 association-jappo.bindora.test
```

### URLs d'accès aux services :
- **Studio Admin (Back-office) :** `http://admin.bindora.test:3000`
- **Portail Public Organisation :** `http://institut-demo-thies.bindora.test:3001`
- **Site Vitrine Marketing :** `http://localhost:3002`
- **API Laravel :** `http://localhost:8000/api/v1`
- **Boîte de courriels de test Mailpit :** `http://localhost:8025`
- **Console Stockage MinIO :** `http://localhost:9001`

### Mode Headless (Exemple d'intégration avec CodeZoneSN) :
Pour consommer les articles d une organisation depuis un frontend externe (ex: `https://codezonesn.com`), transmettez l en-tête `X-Organization-Slug` :
```typescript
const res = await fetch("http://api.bindora.app/api/v1/public/contents", {
  headers: {
    Accept: "application/json",
    "X-Organization-Slug": "codezonesn",
  },
});
const { data: articles } = await res.json();
```

### Comptes de démonstration pré-configurés :
| Organisation | Rôle | E-mail | Mot de passe |
|---|---|---|---|
| Institut Démo Thiès | `organization_admin` | `admin@institut-demo.test` | `password` |
| Institut Démo Thiès | `editor` | `editeur@institut-demo.test` | `password` |
| Association Jappo | `organization_admin` | `admin@jappo.test` | `password` |

---

## 🚀 Les 3 Modes d'Environnement

Le projet supporte 3 modes d'exécution étanches et reproductibles :

1. **Mode Développement Local :**  
   Hot-reloading Turbopack, débogueur, Mailpit pour interception des e-mails et MinIO local compatible S3.
   ```bash
   docker compose up -d
   ```
2. **Mode Sandbox / Staging :**  
   Base de données isolée (`bindora_test`), simulation S3, exécution automatisée des tests Playwright E2E.
   ```bash
   docker compose exec admin-web npx playwright test
   ```
3. **Mode Production Sécurisée :**  
   Images Docker multi-stage optimisées, Nginx HTTPS reverse-proxy, certificats Let's Encrypt Wildcard (`*.bindora.app`), cache Redis et sauvegardes nocturnes chiffrées (`infra/scripts/backup.sh`).
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   ```

---

## 🔄 CI/CD : GitHub Actions & Jenkins

Le projet implémente une stratégie DevOps hybride :
- **GitHub Actions (Production & Cloud-Native) :** Configuré dans `.github/workflows/ci.yml` et `deploy.yml`. Matrice de tests parallélisée sur Ubuntu, audit des vulnérabilités de dépendances (`npm audit` & `composer audit`), tests Pest PHP, tests Playwright E2E et publication sur GitHub Container Registry (GHCR).
- **Jenkins (Standard Entreprise On-Premise) :** Pipeline déclaratif complet disponible dans `infra/jenkins/Jenkinsfile` pour répondre aux environnements d'entreprise traditionnels.

---

## 🧪 Tests & Assurance Qualité

```bash
# Tests unitaires et d'intégration Backend (Pest PHP)
docker compose exec api php artisan test

# Tests End-to-End Frontend (Playwright)
docker compose exec admin-web npx playwright test

# Audit de conformité de style de code PHP (Laravel Pint)
docker compose exec api ./vendor/bin/pint --test

# Linting et vérification TypeScript Frontend
npm --prefix apps/admin-web run lint
```

---

## ⚖️ Conformité Juridique & RGPD

Bindora intègre nativement les exigences du Règlement Général sur la Protection des Données (RGPD) et de la loi sénégalaise 2008-12 :
- Gestion du consentement cookies conforme aux recommandations CNIL (Opt-in préalable, absence de cookies tiers).
- Privacy Center intégré permettant l'exercice direct des droits d'accès, de rectification et d'effacement.
- Pour consulter l'audit complet, voir **[docs/legal/CONFORMITE_JURIDIQUE_ET_RGPD.md](docs/legal/CONFORMITE_JURIDIQUE_ET_RGPD.md)**.

---

## 📄 Licence

Ce projet est sous licence **MIT**. Voir le fichier [LICENSE](LICENSE) pour plus d'informations.
