# 🚀 Guide de Déploiement en Production - Bindora Stack

Ce guide couvre les étapes complètes pour déployer la stack **Bindora** en production de manière fiable, sécurisée et scalable.

---

## 🏗️ 1. Architecture de Déploiement Recommandée

Deux approches principales sont possibles selon vos préférences d infrastructure :

### Option 1 : Déploiement VPS Dédié (Docker Compose & Nginx Reverse Proxy) - Recommandé
- **Un VPS Ubuntu 22.04 / 24.04** (ex: Hetzner, DigitalOcean, OVH) :
  - Minimum : 2 vCPU, 4 Go RAM, 40 Go SSD.
- **Docker & Docker Compose** pour orchestrer :
  - `api` (Laravel PHP 8.3-fpm)
  - `mysql` (Base de données MySQL 8.0)
  - `redis` (Cache et sessions)
  - `minio` (Stockage d objets S3 avec console)
  - `admin-web`, `public-web`, `marketing-web` (Images Next.js optimisées)
  - `nginx-proxy` avec **Certbot Let s Encrypt** pour le SSL Wildcard (`*.bindora.app`).

### Option 2 : Déploiement Hybride Cloud-Native
- **Backend (API Laravel + MySQL + Redis) :** Railway, Render ou VPS via Coolify.
- **Stockage Médias :** AWS S3, Cloudflare R2 ou MinIO hébergé.
- **Frontends (Next.js) :** Vercel ou Cloudflare Pages (déploiement en 1 clic depuis GitHub).

---

## 🔐 2. Configuration des Domaines et DNS

Pour que le multi-tenant par sous-domaine fonctionne en production, vous devez configurer les entrées DNS chez votre registrar (ex: Namecheap, Cloudflare, OVH) :

| Type | Nom d hôte | Cible / Valeur | Description |
|---|---|---|---|
| **A** | `bindora.app` | `IP_DE_VOTRE_VPS` | Site vitrine (marketing-web) |
| **A** | `api.bindora.app` | `IP_DE_VOTRE_VPS` | API Backend Laravel |
| **A** | `admin.bindora.app` | `IP_DE_VOTRE_VPS` | Studio d administration (admin-web) |
| **A** | `*.bindora.app` (Wildcard) | `IP_DE_VOTRE_VPS` | Portails publics des organisations (public-web) |

---

## 🛠️ 3. Préparation des Fichiers d Environnement

### A. Backend (`apps/api/.env`)

```env
APP_NAME=Bindora
APP_ENV=production
APP_KEY=base64:... # Généré avec php artisan key:generate
APP_DEBUG=false
APP_URL=https://api.bindora.app
APP_ROOT_DOMAIN=bindora.app

LOG_CHANNEL=daily
LOG_LEVEL=info

# Base de données
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=bindora_prod
DB_USERNAME=bindora_user
DB_PASSWORD=UN_MOT_DE_PASSE_TRES_FORT

# Cache & Sessions
SESSION_DRIVER=redis
CACHE_STORE=redis
QUEUE_CONNECTION=redis
REDIS_HOST=redis
REDIS_PASSWORD=null
REDIS_PORT=6379

# Sanctum & Domaines
SANCTUM_STATEFUL_DOMAINS=admin.bindora.app,*.bindora.app,bindora.app
SESSION_DOMAIN=.bindora.app

# CORS (Autorise CodeZoneSN et vos domaines)
CORS_ALLOWED_ORIGINS=https://admin.bindora.app,https://bindora.app,https://codezonesn.com,https://www.codezonesn.com

# Stockage MinIO / S3
FILESYSTEM_DISK=minio
MINIO_ENDPOINT=https://s3.bindora.app
MINIO_KEY=VOTRE_MINIO_ROOT_USER
MINIO_SECRET=VOTRE_MINIO_ROOT_PASSWORD
MINIO_BUCKET_PRIVATE=bindora-private
MINIO_BUCKET_PUBLIC=bindora-public
MINIO_PUBLIC_URL=https://s3.bindora.app/bindora-public
```

### B. Admin Web (`apps/admin-web/.env.production`)

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.bindora.app/api/v1
NEXT_PUBLIC_PUBLIC_URL=https://bindora.app
```

### C. Public Web (`apps/public-web/.env.production`)

```env
NODE_ENV=production
INTERNAL_API_URL=http://api:8000/api/v1
NEXT_PUBLIC_API_URL=https://api.bindora.app/api/v1
NEXT_PUBLIC_PUBLIC_URL=https://bindora.app
```

### D. Marketing Web (`apps/marketing-web/.env.production`)

```env
NODE_ENV=production
NEXT_PUBLIC_ADMIN_URL=https://admin.bindora.app
```

---

## 🚀 4. Déploiement Pas à Pas sur VPS avec Docker

```bash
# 1. Mettre à jour le système et installer Docker
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ufw
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. Configurer le pare-feu
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# 3. Cloner le dépôt
git clone https://github.com/mhdlamine21/Bindora.git /opt/bindora
cd /opt/bindora

# 4. Configurer les variables d environnement
cp apps/api/.env.example apps/api/.env
nano apps/api/.env

# 5. Lancer la stack de production
docker compose -f docker-compose.prod.yml up -d --build

# 6. Initialiser la base de données de production
docker compose -f docker-compose.prod.yml exec api php artisan key:generate --force
docker compose -f docker-compose.prod.yml exec api php artisan migrate --force
docker compose -f docker-compose.prod.yml exec api php artisan config:cache
docker compose -f docker-compose.prod.yml exec api php artisan route:cache
docker compose -f docker-compose.prod.yml exec api php artisan view:cache
```

---

## 🔒 5. Certificat SSL Wildcard (Let's Encrypt)

Pour obtenir un certificat SSL qui couvre `bindora.app`, `api.bindora.app`, `admin.bindora.app` et tous les sous-domaines des organisations (`*.bindora.app`) :

```bash
sudo apt install -y certbot python3-certbot-dns-cloudflare # Ou python3-certbot-nginx

# Certificat Wildcard via défi DNS
sudo certbot certonly --manual --preferred-challenges=dns \
  -d "bindora.app" -d "*.bindora.app"
```

Les certificats générés dans `/etc/letsencrypt/live/bindora.app/` sont ensuite montés dans la configuration Nginx du conteneur reverse-proxy.

---

## 💾 6. Sauvegardes Automatiques

Le projet inclut déjà le script de sauvegarde chiffrée dans `infra/scripts/backup.sh`.
Ajoutez une tâche cron nocturne :

```bash
sudo crontab -e
# Ajout de la ligne (exécuté tous les soirs à 2h du matin) :
0 2 * * * /opt/bindora/infra/scripts/backup.sh >> /var/log/bindora-backup.log 2>&1
```

