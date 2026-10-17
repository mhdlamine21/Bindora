# Modele de securite

Synthese des decisions prises lors de la revue de securite, toutes appliquees dans le
code. Niveau de sensibilite retenu : eleve (comptes utilisateurs, donnees personnelles,
contenu d organisations, pas de paiement au mvp).

## Authentification
- Laravel Sanctum, cookies httponly, secure en production, samesite=lax
- Cookies scopes a .bindora.app, auth exclusivement sur admin.bindora.app
- Mot de passe hashe avec l algorithme recommande par laravel (bcrypt)
- Verification e-mail, reset password avec token a duree limitee (60 minutes)
- Rate limiting : voir tableau ci dessous

## Rate limiting (app/Providers/AppServiceProvider.php)

| Endpoint | Limite |
|---|---|
| Login | 5 / minute / ip+email |
| Reset password | 3 / heure / ip |
| Invitation membre | 20 / heure / organisation |
| Upload media | 30 / heure / utilisateur |
| Demande privacy publique | 5 / heure / ip |
| Api generale authentifiee | 120 / minute / utilisateur |

## Isolation multi-tenant
- TenancyContext, resolution par TenantResolver (sous domaine ou session)
- Global Scope BelongsToOrganizationScope applique automatiquement
- Test d isolation cross-tenant non negociable sur chaque module (tenancy,
  content, media, privacy)

## Autorisation
- TenantOwnedPolicy, ordre : appartenance tenant puis role puis propriete
- Jamais de confiance au frontend pour une verification de securite

## Securite fichiers
- Whitelist extension (jpg, jpeg, png, webp, pdf)
- Verification du vrai type mime via finfo, jamais le content-type du navigateur
- Nom de fichier genere cote serveur (ulid)
- Stockage minio prive par defaut, url signees temporaires (1h)
- Seam MediaScanner anticipe pour un antivirus reel en v2

## Cors
- Origine unique autorisee : https://admin.bindora.app (+ localhost en dev)
- Site public en lecture seule non authentifiee, pas de credentials cors necessaires

## Audit et donnees personnelles
- Anonymisation plutot que suppression physique des comptes
- Soft delete + 30 jours de grace pour la suppression d une organisation
- Privacy Center reserve aux organization_admin
- Consentement cookies versionne, aucune donnee personnelle associee au jeton

Voir aussi `docs/security/threat-model.md` et `docs/legal/LEGAL_REVIEW_REQUIRED.md`.
