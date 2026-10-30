# Plan de Déploiement & Guide d'Exploitation Multi-Environnements - Bindora CMS

> **Projet :** Bindora CMS (SaaS Multi-Tenant API-First)  
> **Date de mise à jour :** 30 Octobre 2026 • Version 2.2  
> **Auteur :** Lead Developer / DevOps Engineer  
> **Statut :** Production-Ready • Validé pour Portfolio, CV & Entretien Technique

---

## 1. Matrice des 3 Modes d'Environnement

Bindora est conçu pour fonctionner de manière reproductible à travers 3 modes d'exécution étanches :

| Caractéristique | Mode 1 : Développement Local | Mode 2 : Sandbox / Staging | Mode 3 : Production Sécurisée |
|---|---|---|---|
| **Objectif** | Développement actif & hot-reloading | Recette technique, tests E2E & démonstrations | Exploitation réelle haute disponibilité |
| **Fichier Compose** | `docker-compose.yml` | `docker-compose.yml` (profil test) | `docker-compose.prod.yml` |
| **Applications Frontend** | Serveurs Next.js dev (Turbopack) | Builds de production locaux ou staging | Images Docker multi-stage optimisées |
| **Serveur API** | PHP 8.3 CLI Server avec 4 workers | PHP 8.3 CLI ou FPM | PHP-FPM + Nginx haute performance |
| **Base de Données** | MySQL 8.0 local (`bindora`) | MySQL 8.0 (`bindora_test` / fixtures) | MySQL 8.0 avec volume persistant & backups |
| **Messagerie** | Mailpit (`http://localhost:8025`) | Mailpit ou sandbox SMTP | Relais SMTP transactionnel TLS sécurisé |
| **Stockage Médias** | MinIO local (`http://localhost:9000`) | MinIO / S3 bucket sandbox | Cluster S3 / MinIO privé avec URL signées |
| **Certificats SSL** | HTTP local (`.bindora.test`) | Let's Encrypt Staging ou auto-signé | Let's Encrypt Wildcard (`*.bindora.app`) |

---

## 2. Guide d'Exécution par Environnement

### Mode 1 : Démarrage en Développement Local

```bash
# 1. Cloner le dépôt et entrer dans le projet
git clone https://github.com/votre-nom/bindora.git
cd bindora

# 2. Configurer les variables d'environnement
cp apps/api/.env.example apps/api/.env

# 3. Lancer l'infrastructure complète via Docker Compose
docker compose up -d --build

# 4. Configurer la clé d'application et exécuter les migrations + seeders
docker compose exec api php artisan key:generate
docker compose exec api php artisan migrate --seed

# 5. Configurer la résolution des sous-domaines dans C:\Windows\System32\drivers\etc\hosts (ou /etc/hosts)
# 127.0.0.1 admin.bindora.test
# 127.0.0.1 institut-demo-thies.bindora.test
# 127.0.0.1 association-jappo.bindora.test
```

**Accès aux services :**
- Back-office Admin : [http://admin.bindora.test:3000](http://admin.bindora.test:3000)
- Portail Public : [http://institut-demo-thies.bindora.test:3001](http://institut-demo-thies.bindora.test:3001)
- Site Vitrine Marketing : [http://localhost:3002](http://localhost:3002)
- API Laravel : [http://localhost:8000/api/v1](http://localhost:8000/api/v1)
- Boîte mail de test Mailpit : [http://localhost:8025](http://localhost:8025)

---

### Mode 2 : Mode Sandbox / Staging & Recette Automatisée

Le mode Sandbox isole complètement les tests et permet d'exécuter la suite complète d'intégration sans altérer les données de développement :

```bash
# 1. Exécuter la suite complète de tests Pest PHP en environnement isolé
docker compose exec api php artisan test --parallel

# 2. Lancer les tests End-to-End Playwright (Admin & Auth Sanctum)
docker compose exec admin-web npx playwright test

# 3. Réinitialiser la sandbox avec des jeux de données d'essai réalistes
docker compose exec api php artisan migrate:fresh --seed
```

---

### Mode 3 : Déploiement en Production (VPS Ubuntu 24.04 LTS)

#### Étape 1 : Préparation du Serveur VPS
```bash
# Mise à jour système et installation des paquets requis
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ufw fail2ban certbot python3-certbot-nginx

# Configuration du pare-feu UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# Installation du moteur Docker officiel
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

#### Étape 2 : Configuration DNS (Gestionnaire OVH / Cloudflare)
Créer les enregistrements DNS de type `A` pointant vers l'adresse IP publique de votre VPS :
- `bindora.app` -> `<IP_VPS>` (Site marketing vitrine)
- `admin.bindora.app` -> `<IP_VPS>` (Studio back-office)
- `api.bindora.app` -> `<IP_VPS>` (API REST Laravel)
- `*.bindora.app` -> `<IP_VPS>` (Wildcard pour tous les sous-domaines d'organisations clientes)

#### Étape 3 : Déploiement des Conteneurs
```bash
# 1. Cloner le dépôt sur le serveur
git clone https://github.com/votre-nom/bindora.git /var/www/bindora
cd /var/www/bindora

# 2. Créer le fichier d'environnement de production sécurisé
cp apps/api/.env.example .env
nano .env  # Renseigner les mots de passe forts, APP_ENV=production, APP_DEBUG=false

# 3. Obtenir les certificats SSL Let's Encrypt Wildcard
sudo certbot certonly --manual --preferred-challenges=dns -d "bindora.app" -d "*.bindora.app"

# 4. Lancer la pile en production
docker compose -f docker-compose.prod.yml up -d

# 5. Initialisation de la base et mise en cache
docker compose -f docker-compose.prod.yml exec api php artisan key:generate
docker compose -f docker-compose.prod.yml exec api php artisan migrate --force
docker compose -f docker-compose.prod.yml exec api php artisan config:cache
docker compose -f docker-compose.prod.yml exec api php artisan route:cache
docker compose -f docker-compose.prod.yml exec api php artisan view:cache
```

---

## 3. Cahier de Recette & Tests de Fumée (Smoke Tests)

Avant de déclarer une version prête pour la production, exécuter la checklist suivante :

- [ ] **SSL / TLS :** Vérifier que la navigation sur `https://bindora.app` affiche un cadenas vert valide (Note SSL Labs A+).
- [ ] **Isolation Multi-Tenant :** Se connecter avec `admin@institut-demo.test` et vérifier l'impossibilité d'accéder aux contenus d'`association-jappo`.
- [ ] **Workflow de Publication :** Créer un article en *Brouillon*, soumettre en *Relecture*, valider en *Approuvé*, programmer puis *Publier*. Vérifier son apparition instantanée sur le portail public.
- [ ] **Upload S3 :** Téléverser une image de couverture, vérifier la génération de l'URL signée MinIO et son affichage responsive.
- [ ] **Cookies & RGPD :** Vérifier que le bandeau cookie s'affiche sur la première visite et conserve le choix au rechargement.
- [ ] **Mode Sombre / Clair :** Basculer le thème depuis le nouvel en-tête et vérifier la persistance dans `localStorage`.

---

## 4. Sauvegardes & Restauration d'Urgence (Disaster Recovery)

### Sauvegarde Quotidienne Automatique
Le script `infra/scripts/backup.sh` est programmé via `cron` tous les jours à 02h00 :
```bash
# Éditer la crontab root
crontab -e
# Ajouter la ligne suivante :
0 2 * * * /var/www/bindora/infra/scripts/backup.sh >> /var/log/bindora-backup.log 2>&1
```

### Procédure de Restauration en Cas d'Incident
En cas de corruption ou de défaillance matérielle, utiliser le script de restauration :
```bash
sudo ./infra/scripts/restore.sh /var/backups/bindora/mysql/bindora_2026-10-30_02-00-00.sql.gz
```

---

## 5. Stratégie de Scalabilité & Évolution Future

Pour faire évoluer Bindora face à une croissance de trafic :

1. **Phase 1 (Actuelle - jusqu'à 50 organisations, 200 000 visites/mois) :**
   - Monolithe modulaire optimisé sur 1 VPS (4 vCPU, 8 Go RAM). Caches Redis en mémoire pour les requêtes publiques.
2. **Phase 2 (Scalabilité Verticale & Découplage des Données) :**
   - Migration de MySQL vers une base de données managée (OVH Cloud Managed DB ou AWS RDS avec réplicas en lecture).
   - Migration du stockage MinIO vers Cloudflare R2 ou AWS S3 avec CDN Cloudflare en façade.
3. **Phase 3 (Scalabilité Horizontale & Haute Disponibilité) :**
   - Déploiement de conteneurs Next.js et API stateless derrière un Load Balancer (HAProxy ou Traefik).
   - Évolution de l'orchestration vers un cluster Kubernetes (K3s ou Managed EKS/GKE) selon les critères définis dans l'**ADR-007**.
