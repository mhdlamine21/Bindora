# Guide API

Toutes les routes vivent sous `/api/v1`. Authentification par cookie Sanctum
(`POST /sanctum/csrf-cookie` avant toute mutation depuis un navigateur).

## Authentification
- `POST /auth/register` - inscription
- `POST /auth/login` - connexion
- `POST /auth/logout` - deconnexion (authentifie)
- `POST /auth/forgot-password`, `POST /auth/reset-password`
- `GET /me` - utilisateur courant (authentifie)

## Organisations (authentifie)
- `POST /organizations` - creation a l onboarding
- `POST /organizations/switch` - changer l organisation active

## Membres (authentifie, organisation active requise)
- `GET /memberships`, `POST /memberships/invite`
- `PATCH /memberships/{id}/role`, `DELETE /memberships/{id}`

## Contenus (authentifie, organisation active requise)
- `GET /contents`, `POST /contents`, `GET /contents/{id}`
- `PATCH /contents/{id}`, `DELETE /contents/{id}`
- `POST /contents/{id}/transition`, `GET /contents/{id}/workflow-history`
- `POST /contents/bulk-transition`

## Medias (authentifie, organisation active requise)
- `GET /media`, `POST /media`, `DELETE /media/{id}`

## Privacy (authentifie, organization_admin uniquement)
- `GET /privacy-requests`, `PATCH /privacy-requests/{id}/status`

## Public (sans authentification, resolu par sous domaine)
- `GET /public/contents`, `GET /public/contents/{slug}`, `GET /public/categories`
- `POST /public/cookie-consents`, `GET /public/cookie-consents/{token}`
- `POST /public/privacy-requests`

Documentation Swagger/OpenAPI a ajouter une fois ces endpoints stabilises par
l usage reel, conformement au document initial.
