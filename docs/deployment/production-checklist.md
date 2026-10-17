# Checklist de deploiement production

A cocher integralement avant toute mise en ligne reelle, meme a des fins de
demonstration publique prolongee.

## Secrets GitHub Actions a configurer (une seule fois)
- [ ] `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY` (cle privee dediee au deploiement,
  jamais ta cle personnelle)
- [ ] Le `GITHUB_TOKEN` par defaut suffit pour ghcr.io, aucun secret supplementaire

## Procedure de deploiement reelle
1. Fusionner sur `main` une fois la CI verte
2. `git tag v0.x.0 && git push --tags`
3. Le workflow `deploy.yml` attend que la CI du commit tague soit verte, construit
   et publie les 4 images sur ghcr.io, puis se connecte au VPS pour puller et
   relancer via `docker-compose.prod.yml`, migre la base, verifie `/up`
4. En cas d echec du health check final, le workflow s arrete en erreur : revenir
   au tag precedent (voir procedure de rollback plus bas) avant d investiguer

## Avant le premier deploiement
- [ ] Nom de domaine achete et dns wildcard `*.bindora.app` configure
- [ ] Certificat ssl wildcard genere (certbot ou equivalent)
- [ ] `.env` de production rempli avec de vrais secrets, jamais commits
- [ ] `APP_DEBUG=false` en production, verifie explicitement
- [ ] `APP_KEY` genere et different de tout environnement local
- [ ] Compte Resend ou Brevo configure pour l e-mail transactionnel reel
- [ ] Compte Sentry configure, dsn renseigne backend et frontend
- [ ] Bucket minio prive et public crees, credentials securises
- [ ] `docs/legal/LEGAL_REVIEW_REQUIRED.md` relu, pages legales completees
  ou explicitement marquees comme non finalisees

## Securite
- [ ] `infra/docker/nginx.production.conf` adapte et teste
- [ ] Cors verifie : seule admin.bindora.app peut s authentifier
- [ ] Rate limiting verifie en conditions reelles
- [ ] Headers de securite ajoutes (hsts, x-content-type-options, etc)
- [ ] HTTPS verifie de bout en bout : redirection nginx port 80 -> 443,
  URL::forceScheme actif (APP_ENV=production), liens d email bien en https
- [ ] `composer audit` et `npm audit` verifies sans vulnerabilite critique
- [ ] Dependabot actif sur le depot GitHub

## Sauvegardes
- [ ] `infra/scripts/backup.sh` installe en cron quotidien sur le vps
- [ ] Destination de stockage externe au vps configuree et testee
- [ ] Une restauration complete testee au moins une fois reellement

## Apres le premier deploiement
- [ ] `php artisan migrate --force` execute avec succes
- [ ] Health check `/up` repond 200
- [ ] Un compte de test cree, verifie, et peut publier un contenu de bout en bout
- [ ] Rollback documente : comment revenir a la version precedente en cas de probleme

## Procedure de rollback
1. Conserver l image docker precedente taguee avant chaque deploiement
2. En cas de probleme, relancer `docker compose up -d` avec le tag precedent
3. Si une migration a cause le probleme, executer la migration `down` correspondante
   avant de revenir en arriere, jamais l inverse
