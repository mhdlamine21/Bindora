# Modele de menaces

## Fuite de donnees cross-tenant
**Risque :** un membre d une organisation accede aux donnees d une autre.
**Mitigation :** TenancyContext + Global Scope, teste explicitement sur chaque module
(tenancy, content, media, privacy). Voir ADR-005.

## Upload de fichier malveillant
**Risque :** un fichier executable renomme avec une extension autorisee.
**Mitigation :** verification du vrai type mime via finfo, nom de fichier genere
cote serveur, stockage hors racine publique, seam antivirus anticipe pour v2.

## Enumeration de comptes ou d organisations
**Risque :** deviner quels comptes ou organisations existent via les messages d erreur.
**Mitigation :** messages generiques sur login, reset password et resolution de tenant,
code http identique (404) pour organisation introuvable et organisation suspendue
vis a vis d un visiteur non authentifie.

## Abus de l invitation ou du formulaire privacy public
**Risque :** spam ou deni de service via des endpoints non authentifies.
**Mitigation :** rate limiting chiffre sur invitation, upload et demande privacy.

## Escalade de privileges via le dernier organization_admin
**Risque :** une organisation se retrouve sans aucun administrateur.
**Mitigation :** MembershipPolicy interdit le retrait ou la retrogradation du dernier
organization_admin.

## Contenu non publie visible publiquement a cause du cache
**Risque :** un cache mal invalide expose un brouillon.
**Mitigation :** au mvp, aucun cache sur les endpoints publics, filtre explicite
status=published a chaque requete. Regle d invalidation a definir avant tout cache v2,
voir docs/architecture/caching.md.

## Compromission du vps
**Risque :** perte de donnees si le serveur est compromis ou tombe en panne.
**Mitigation :** backup quotidien automatise (infra/scripts/backup.sh), stockage hors
du vps principal, retention 7 jours, restauration testee manuellement avant mise en
production reelle.
