# 🧪 Guide Complet des Tests Automatisés en Local - Bindora

Ce guide récapitule **toutes les suites de tests automatisés** du monorepo Bindora, comment les exécuter sur votre machine et comment interpréter leurs résultats.

---

## 📊 Résumé de la Couverture de Tests

| Suite de Tests                 | Outil              | Périmètre                                             | Quantité                        | Temps d exécution |
| ------------------------------ | ------------------ | ----------------------------------------------------- | ------------------------------- | ----------------- |
| **Backend Unit & Feature**     | **Pest PHP**       | API REST, Sanctum, RBAC, Tenancy, Workflow, RGPD      | **92 tests (165 assertions)**   | ~10-15s           |
| **Linting TypeScript**         | **ESLint 9**       | Les 3 apps Next.js (`admin`, `public`, `marketing`)   | Analyse statique complète       | ~5s               |
| **Tests de Fumée Vitrine**     | **Playwright**     | Routes statiques, cookies, formulaire de contact      | **16 tests**                    | ~10s              |
| **Tests E2E Parcours Complet** | **Playwright**     | Inscription, onboarding, relecture, publication, RGPD | **10 scénarios complets**       | ~1-2 min          |
| **Audit des Dépendances**      | **Composer & npm** | Vulnérabilités de sécurité                            | Dépendances backend et frontend | ~5s               |

---

## 1. Tests Backend Laravel (Pest PHP)

Les tests backend couvrent l ensemble des règles métier (isolation multi-tenant, workflow éditorial à 7 états, Sanctum, conformité RGPD et endpoints headless).

### A. Exécution avec Docker Compose (Recommandé en environnement complet)

```bash
docker compose exec api php artisan test
```

### B. Exécution en local sous Windows / PowerShell

```powershell
Set-Location apps/api
php -d extension_dir=ext -d extension=pdo_sqlite -d extension=sqlite3 -d extension=gd vendor/bin/pest
```

### C. Exécuter un fichier de test spécifique

```bash
# Tester uniquement la résolution de tenant et le headless
php artisan test tests/Feature/PublicSite/PublicContentTest.php

# Tester le workflow de validation éditoriale
php artisan test tests/Unit/Workflow/ContentWorkflowTest.php
```

---

## 2. Vérification ESLint sur les 3 Applications Frontend

Pour s assurer qu il n y a aucune erreur de compilation, de syntaxe ou de hook React :

```bash
# Vérifier l application admin
npm --prefix apps/admin-web run lint

# Vérifier le portail public
npm --prefix apps/public-web run lint

# Vérifier le site marketing
npm --prefix apps/marketing-web run lint
```

**Résultat attendu :** Les 3 commandes doivent se terminer avec `0 errors, 0 warnings`.

---

## 3. Tests de Fumée du Site Vitrine (`marketing-web`)

Ces tests vérifient que toutes les pages clés du site vitrine répondent sans erreur 500 et que les composants interactifs (menu mobile, bandeau cookies, formulaire) fonctionnent :

```bash
# 1. Se placer dans le répertoire
cd apps/marketing-web

# 2. Exécuter les tests Playwright
npx playwright test
```

---

## 4. Tests E2E Complets (Playwright - 10 Scénarios)

Le fichier `apps/admin-web/e2e/full-flow.spec.ts` exécute un test de bout en bout réaliste simulant un utilisateur réel dans le navigateur :

1. Création d un compte admin
2. Vérification e-mail via Mailpit et création d une organisation
3. Création d un premier brouillon d article
4. Soumission à relecture
5. Invitation d un réviseur, acceptation et validation de l article
6. Publication officielle par l administrateur
7. Vérification de l apparition immédiate de l article sur le site public
8. Vérification de l étanchéité multi-tenant (l article n apparaît pas sur une autre organisation)
9. Modification et sauvegarde des préférences cookies
10. Soumission d une demande de suppression RGPD

### Lancement des tests E2E :

```bash
# Dans le dossier admin-web (la stack Docker ou les serveurs locaux doivent être démarrés) :
cd apps/admin-web
npx playwright test

# Avec interface graphique interactive (Playwright UI) :
npx playwright test --ui
```

---

## 5. Audit de Sécurité des Dépendances

Exécuté dans les pipelines CI/CD pour prévenir toute faille de sécurité :

```bash
# Audit Composer Backend
composer audit --working-dir=apps/api

# Audit npm Frontends
npm audit --prefix apps/admin-web --audit-level=critical
npm audit --prefix apps/public-web --audit-level=critical
npm audit --prefix apps/marketing-web --audit-level=critical
```
