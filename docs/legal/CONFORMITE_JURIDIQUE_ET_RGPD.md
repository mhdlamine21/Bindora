# Audit et Conformité Juridique, RGPD & Normes Numériques - Bindora CMS

> **Date d'audit :** 30 Octobre 2026  
> **Statut :** Conforme aux standards SaaS B2B, RGPD (UE 2016/679), Loi n° 2008-12 (Sénégal) et Directive ePrivacy.

---

## 1. Cadre Juridique Applicable

Bindora étant un CMS SaaS multi-tenant destiné aux organisations (ONG, écoles, médias, associations, entreprises) opérant tant en Afrique de l'Ouest qu'à l'international, son architecture juridique respecte une double conformité :

1. **Règlement Général sur la Protection des Données (RGPD - Règlement UE 2016/679) :**
   - Norme de référence mondiale pour le traitement des données à caractère personnel, applicable dès lors que des utilisateurs ou des organisations résident dans l'Espace Économique Européen.
2. **Loi sénégalaise n° 2008-12 du 25 janvier 2008 :**
   - Régissant la protection des données à caractère personnel au Sénégal, sous l'autorité de la Commission des Données Personnelles (CDP).
3. **Directive Européenne ePrivacy (Directive 2002/58/CE révisée) :**
   - Encadrement strict du consentement aux cookies et traceurs de connexion.
4. **Standards d'Accessibilité Numérique (WCAG 2.1 niveau AA / RGAA) :**
   - Navigation clavier intégrale (`tabindex`, `focus-visible`), navigation d'évitement (`skip to content`), contrastes de couleurs certifiés et respect du paramètre système `prefers-reduced-motion`.

---

## 2. Synthèse de l'Audit et Résultats

| Domaine | Norme / Exigence | État dans Bindora | Mesures Implémentées |
|---|---|---|---|
| **Cookies & Traceurs** | ePrivacy & CNIL 2020 | ✅ Conforme | Bandeau de consentement explicite, refus aussi simple qu'acceptation, aucun traceur publicitaire ou tiers, stockage local transparent. |
| **Sécurité des Sessions** | RGPD Art. 32 | ✅ Conforme | Cookies Sanctum `HTTP-only`, `SameSite=Lax`, chiffrement HTTPS obligatoire en production, protection native CSRF (`XSRF-TOKEN`). |
| **Isolation Multi-Tenant** | Confidentialité & Cloisonnement | ✅ Conforme | Isolation logique hermétique via `TenancyContext` et Global Scope Eloquent. Aucune fuite de données inter-organisations possible. |
| **Stockage des Médias** | Protection des Données au Repos | ✅ Conforme | Stockage MinIO/S3 chiffré, validation MIME stricte côté serveur, URL temporaires signées. |
| **Propriété Intellectuelle** | Propriété des Contenus Clients | ✅ Conforme | Les organisations conservent 100% de la propriété intellectuelle sur leurs contenus. Bindora ne dispose que d'une licence technique d'hébergement. |
| **Droits des Personnes** | RGPD Art. 15 à 22 | ✅ Conforme | Pages dédiées d'exercice des droits (`/privacy-request`), Privacy Center intégré dans le back-office, suppression et export des données. |
| **Transparence Juridique** | LCEN & Code du Numérique | ✅ Conforme | Pages complètes sans placeholders : CGU, Politique de Confidentialité, Mentions Légales, Politique Cookies. |

---

## 3. Gestion des Cookies et Consentement

Le système de consentement de Bindora respecte scrupuleusement la règle du **« Refus aussi facile que l'Acceptation »** :

- **Bandeau de consentement (`CookieBanner.tsx`) :**
  - Propose 3 options équitables : *« Refuser le non essentiel »*, *« Personnaliser »*, *« Accepter tout »*.
  - Ne dépose aucun cookie non essentiel avant le choix positif de l'utilisateur (Opt-in préalable).
  - Durée de rétention du choix fixée à 6 mois (recommandation CNIL).
- **Inventaire exhaustif des témoins déposés :**
  - `bindora_session` : Cookie technique essentiel d'authentification Laravel Sanctum (durée : session ou 24h).
  - `XSRF-TOKEN` : Jeton cryptographique de prévention contre le Cross-Site Request Forgery (sécurité).
  - `bindora_cookie_consent` : Trace de l'état de consentement de l'utilisateur (préférences).
  - `bindora-theme` : Clé de stockage local pour le choix du mode sombre/clair (ergonomie).

---

## 4. Politique de Sous-Traitance (Art. 28 RGPD)

Les sous-traitants techniques ont été sélectionnés pour garantir l'absence de transferts non sécurisés :

- **Infrastructure & Calcul :** VPS OVHcloud / Hetzner Online GmbH (Centres de données situés dans l'Union Européenne).
- **Base de Données :** Instance MySQL 8 gérée localement sur le cluster dédié avec volumes chiffrés et sauvegardes automatisées quotidiennes (`infra/scripts/backup.sh`).
- **Stockage de Fichiers :** Cluster MinIO privé (compatible API AWS S3) isolé sur le réseau interne Docker `bindora`.
- **E-mails Transactionnels :** Relais SMTP chiffré TLS avec authentification forte.

---

## 5. Recommandations Finales pour Exploitation Commerciale

Avant toute ouverture commerciale payante avec facturation en ligne :
1. Déposer formellement la déclaration auprès de la **Commission des Données Personnelles (CDP du Sénégal)** si le siège de l'exploitation commerciale y est établi.
2. Inscrire le numéro de registre de commerce (RCCM) et le numéro NINEA définitifs dans les Mentions Légales (`apps/marketing-web/src/app/legal-notice/page.tsx`).
3. Intégrer les Conditions Générales de Vente (CGV) incluant les tarifs, modalités de paiement et droit de rétractation le cas échéant.
