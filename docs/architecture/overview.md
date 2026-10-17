# Vue d ensemble de l architecture

Bindora est un monolithe modulaire : une api laravel unique, decoupee en modules
internes clairs, consommee par deux applications next.js independantes.

## Modules backend
- Auth : inscription, connexion, verification e-mail, reset password
- TenancyContext : resolution et isolation multi-tenant, voir ADR-005
- RBAC : policies laravel heritant de TenantOwnedPolicy
- Content : cms (article, page, annonce, evenement)
- ContentWorkflow : machine a etats du workflow editorial, voir ADR-006
- Media : upload securise, stockage minio
- Notification : e-mails transactionnels via Resend/Brevo
- Audit : journal des actions sensibles

Voir `docs/diagrams/component-diagram.mmd` pour la vue graphique complete et
`docs/decisions/` pour la justification de chaque choix structurant.
