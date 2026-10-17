# Directive d'audit complet — Bindora CMS

## A qui s'adresse ce document

Tu es un agent IA avec un acces complet et reel au depot Bindora (Laravel API +
3 apps Next.js : admin-web, public-web, marketing-web), capable d'executer du code
(PHP, Node, Docker), contrairement a la session de conception qui a produit ce depot
et qui n'avait ni PHP ni navigateur disponibles dans son environnement. Tout le code
existant a ete verifie par lecture et par `tsc`/`eslint` uniquement, jamais execute
reellement de bout en bout. Ta mission est de faire ce que cette verification statique
ne pouvait pas faire : executer, auditer, casser, et corriger.

Ne fais aucune hypothese de confiance sur le code existant. Plusieurs bugs reels et
non triviaux ont deja ete trouves apres coup dans ce projet (voir section 8) en
cherchant activement plutot qu'en relisant passivement — pars du principe qu'il en
reste d'autres.

## Comment travailler

- Avance phase par phase, dans l'ordre. Ne saute pas une phase parce qu'elle parait
  redondante avec une autre : elles se recoupent volontairement avec des angles
  differents (lecture de code vs execution reelle vs comportement a l'usage).
- Pour chaque probleme trouve : reproduis-le, corrige-le, ecris un test de
  non-regression, puis continue. Ne te contente jamais de lister un probleme sans le
  corriger si la correction est raisonnable a faire immediatement.
- Documente chaque correction dans un rapport structure (format en section 9), au fur
  et a mesure, pas seulement a la fin.
- Si une correction touche a une decision d'architecture deja actee (voir
  `docs/decisions/ADR-*.md`), ne la renverse pas silencieusement : signale le conflit
  dans le rapport et propose une option, mais n'applique pas le changement sans
  validation humaine.

---

## Phase 0 — Ligne de base automatisee

Avant tout audit manuel, etablis un etat des lieux factuel complet. Rien de ce qui
suit ne doit etre devine ou suppose.

```bash
# backend
cd apps/api
composer install
cp .env.example .env && php artisan key:generate
docker compose up -d mysql redis mailpit minio
php artisan migrate --seed
php artisan test --compact
composer audit
./vendor/bin/pint --test

# frontend, pour chacune des 3 apps (admin-web, public-web, marketing-web)
cd apps/<app>
npm install
npx tsc --noEmit
npm run lint
npm run build
npm audit

# e2e
cd apps/admin-web
npx playwright install --with-deps chromium
npx playwright test
cd apps/marketing-web
npx playwright test
```

Consigne chaque echec, chaque warning, chaque vulnerabilite remontee. Si tout passe,
dis-le explicitement dans le rapport (un audit qui ne trouve rien a ce stade est une
information utile, pas un echec de l'audit).

---

## Phase 1 — Audit de securite

Utilise le skill `/security-codeguard-agent` en mode le plus approfondi disponible,
sur l'ensemble du depot (API Laravel + 3 apps Next.js). Ne te limite pas a son
execution par defaut : complete-le explicitement avec les points suivants, qui sont
specifiques a l'architecture de Bindora et pas forcement couverts generiquement par
le skill.

### 1.1 — Isolation multi-tenant (la zone la plus critique du projet)
- Pour **chaque** ressource tenant-aware (Content, Category, Tag, MediaAsset,
  Membership, PrivacyRequest, CookieConsent), tente un acces cross-organisation par
  IDOR direct : connecte-toi dans l'organisation A, recupere l'ID numerique d'une
  ressource de l'organisation A, connecte-toi dans l'organisation B, et tente
  GET/PATCH/DELETE sur cet ID exact. Chaque tentative doit echouer en 404 (jamais
  403, pour ne pas confirmer l'existence de la ressource).
- Verifie que `BelongsToOrganizationScope` est bien applique sur **tout nouveau
  modele** cree depuis la derniere verification — grep `use BelongsToOrganization`
  dans `app/Models/` et compare avec la liste des tables ayant une colonne
  `organization_id` en migration. Un modele avec la colonne mais sans le trait est
  une faille silencieuse.
- Verifie l'ordre des middlewares dans `bootstrap/app.php` : `ResolveTenant` doit
  s'executer avant `SubstituteBindings` (deja corrige une fois dans ce projet,
  verifie que ca n'a pas regresse).

### 1.2 — Mass assignment et exposition de donnees
- Pour chaque modele Eloquent, verifie que `$fillable` est une liste blanche stricte,
  jamais `$guarded = []`.
- Pour chaque API Resource (`app/Http/Resources/`), verifie qu'aucun champ sensible
  (mot de passe, token, colonne interne) ne peut fuiter, y compris via une relation
  chargee (`whenLoaded`).

### 1.3 — Fichiers et upload
- Tente d'uploader : un fichier executable renomme avec une extension autorisee, un
  fichier de taille exactement a la limite et juste au-dessus, un fichier avec un nom
  contenant des caracteres d'echappement de chemin (`../../etc/passwd`), un fichier
  avec un nom tres long (>255 caracteres), un fichier vide (0 octet), un polyglotte
  (valide a la fois comme image et comme script).
- Verifie qu'une URL signee MinIO expiree est bien refusee, pas seulement que
  l'application en genere une nouvelle.

### 1.4 — Authentification et sessions
- Teste la reutilisation d'un token de reset password apres usage.
- Teste la validite d'une session apres `DELETE /me` (anonymisation) — le cookie
  doit etre immediatement invalide, pas seulement cote serveur applicatif mais
  verifie aussi cote cookie navigateur.
- Teste le comportement si deux onglets sont connectes au meme compte et que l'un
  des deux declenche une deconnexion.
- Verifie que le honeypot anti-spam (inscription, demande privacy) ne peut pas etre
  contourne par un bot qui saute simplement le champ cache plutot que de le remplir
  (verifie que le champ absent du payload est aussi traite correctement, pas
  seulement le cas ou il est rempli).

### 1.5 — Rate limiting en conditions reelles
- Verifie que chaque limite chiffree dans `AppServiceProvider` est reellement
  atteignable et bloquante en conditions reelles (pas seulement testee en isolation
  Pest), y compris apres un redemarrage de Redis.
- Cherche les endpoints sensibles qui n'ont **aucun** rate limiter : relis la liste
  complete des routes dans `routes/api.php` et confirme explicitement, route par
  route, si une limite s'applique ou si son absence est justifiee.

### 1.6 — En-tetes et transport
- Verifie la presence reelle des en-tetes de securite en production (HSTS,
  X-Content-Type-Options, X-Frame-Options, Content-Security-Policy minimal) — ils ne
  sont pas encore configures dans ce depot au moment de cet audit, a confirmer et a
  ajouter si absents.
- Verifie que `URL::forceScheme("https")` et `trustProxies` fonctionnent reellement
  derriere la configuration Nginx fournie (`infra/docker/nginx.production.conf`), pas
  seulement en theorie.

---

## Phase 2 — Audit des cables orphelins

C'est la categorie de bug qui a ete la plus frequente et la plus serieuse trouvee
dans ce projet jusqu'ici : une capacite backend concue, parfois meme testee
unitairement, mais jamais reliee a une route, ou une route jamais reliee a un ecran.
Exemples deja trouves et corriges : `User::anonymize()` sans endpoint,
`Organization::scheduleForDeletion()` sans endpoint, `ContentPolicy` sans methode
`view` (cassait silencieusement un endpoint existant), deux endpoints ajoutes puis
laisses sans aucun bouton dans l'interface.

Ne suppose pas que ce travail a ete fait correctement partout ailleurs. Fais-le
systematiquement, dans les deux sens.

### 2.1 — Backend vers backend
1. Liste chaque methode publique de chaque modele dans `app/Models/`.
2. Pour chacune, grep son utilisation dans `app/Http/Controllers/`. Si une methode
   n'est utilisee nulle part, determine si c'est une dette (a cabler) ou du code mort
   (a supprimer), et agis en consequence.
3. Liste chaque methode de chaque classe dans `app/Policies/`.
4. Pour chacune, confirme qu'elle correspond a un appel `authorize()` ou
   `->can()` quelque part (controleur ou Form Request). Une methode de policy
   jamais appelee est suspecte (code mort ou feature oubliee). Une ability
   appelee sans methode de policy correspondante est un bug actif en production
   (deny silencieux ou erreur), a tester explicitement en conditions reelles pour
   chaque controleur.

### 2.2 — Backend vers frontend
1. Liste exhaustivement chaque route dans `routes/api.php` (methode + chemin).
2. Pour chacune, grep son appel dans les trois `src/lib/api-client.ts` (admin-web,
   public-web, marketing-web n'en a pas besoin puisqu'il n'appelle pas l'API
   Bindora). Une route backend jamais appelee par aucun frontend est soit une dette
   d'interface, soit une route a documenter comme "reservee a un usage futur/API
   externe" explicitement.
3. Inversement, pour chaque fonction exportee par `api-client.ts`, confirme qu'elle
   correspond a une route reellement existante et au bon verbe HTTP.

### 2.3 — Frontend vers ecran reel
1. Liste chaque fonction de `api-client.ts` qui est appelee quelque part dans
   `src/app/`. Une fonction du client API jamais appelee depuis un composant de page
   est un signe qu'un ecran attendu n'existe pas.
2. Pour chaque page de `admin-web/src/app/`, verifie qu'elle est reellement
   atteignable depuis la navigation (Sidebar, lien, ou redirection) — pas seulement
   accessible en tapant l'URL a la main. Un ecran qui n'existe que si on connait son
   URL exacte est une capacite a moitie livree.
3. Verifie specifiquement : la page `/settings` (suppression de compte et
   d'organisation) est-elle testee en E2E ? Elle ne l'etait pas au moment de la
   redaction de cette directive.

### 2.4 — Coherence des variables d'environnement
1. Liste chaque variable lue via `env()` dans le code PHP et chaque variable lue via
   `process.env` dans le code TypeScript.
2. Confirme que chacune est bien documentee dans `.env.example` (API) et dans les
   README respectifs des apps frontend, avec une valeur par defaut sensee.
3. Cherche les variables documentees mais jamais lues (dette de nettoyage) et les
   variables lues mais non documentees (bug de configuration silencieux en
   production).

---

## Phase 3 — Scenarios fonctionnels et cas limites

Ecris un test automatise (Pest pour le backend, Playwright pour les parcours
transverses) pour chaque scenario ci-dessous qui n'est pas deja couvert par la suite
existante. Si un scenario revele un bug, corrige-le avant de passer au suivant.

### 3.1 — Concurrence et double action
- Deux relecteurs approuvent le meme contenu au meme instant (requetes paralleles) :
  le second doit echouer proprement (transition deja effectuee), jamais creer un
  etat incoherent ni une double entree `workflow_actions`.
- Deux administrateurs retirent le meme dernier-autre-admin au meme instant.
- Deux appels paralleles `DELETE /organizations` sur la meme organisation.
- Un upload et une suppression du meme fichier quasi simultanes.

### 3.2 — Matrice complete des protections "dernier administrateur"
Construis la matrice complete des chemins qui pourraient laisser une organisation
sans administrateur, et verifie que chacun est bloque :
- Retrait direct (`DELETE /memberships/{id}`) — deja teste.
- Changement de role direct (`PATCH /memberships/{id}/role`) — deja teste.
- Un admin quitte lui-meme (`MembershipPolicy::leave`, methode presente mais verifie
  si un endpoint l'expose reellement — sinon c'est un nouveau cas de cable orphelin).
- Suppression de compte (`DELETE /me`) — deja teste.
- Suppression d'organisation par un non-dernier-admin alors qu'un autre admin est
  retire au meme moment (ordre des operations).
- Un admin est anonymise alors qu'il a des invitations en attente dans d'autres
  organisations ou il serait aussi le dernier admin potentiel une fois acceptees.

### 3.3 — Invitations, cas non couverts
- Inviter deux fois la meme adresse e-mail dans la meme organisation avant acceptation.
- Inviter une adresse qui a deja un compte anonymise.
- Accepter une invitation, puis qu'un administrateur retire ce membre immediatement
  apres — que se passe-t-il si l'utilisateur a deja un onglet ouvert ?
- Un lien d'invitation est intercepte et utilise par quelqu'un d'autre que le
  destinataire prevu (le jeton ne verifie pas l'identite du porteur) — est-ce
  acceptable au vu du modele de menace, ou faut-il lier le jeton a l'adresse e-mail
  saisie au moment de l'acceptation ?
- Invitation expiree puis une nouvelle invitation envoyee a la meme adresse : les
  deux jetons coexistent-ils proprement ?

### 3.4 — Workflow editorial, cas non couverts
- Tentative de transition directe vers un etat arbitraire via l'API, en contournant
  l'interface (`POST /contents/{id}/transition` avec un `to` qui saute des etapes).
- Modification du contenu pendant qu'il est `scheduled`, puis declenchement de la
  publication programmee — le contenu modifie est-il bien celui qui est publie ?
- La publication programmee elle-meme : rien dans ce depot ne declenche encore
  automatiquement `scheduled -> published` a la date prevue (pas de Laravel
  Scheduler cable). Confirme si c'est le cas et, si oui, c'est un trou fonctionnel
  majeur a corriger : construis la commande Artisan planifiee correspondante avec
  son test.
- Contenu archive : peut-il encore etre modifie ? Republie ? Confirme le
  comportement voulu et qu'il correspond a ce qui est code.
- Suppression d'une categorie ou d'un tag utilise par des contenus existants.

### 3.5 — Media, cas non couverts
- Suppression (soft delete) d'un media encore reference comme `cover_image_path`
  par un contenu publie — le site public casse-t-il proprement ou affiche-t-il une
  image cassee silencieusement ?
- Upload au moment exact ou le quota ou la limite de taille change (si applicable).
- Media public sans alt_text cree directement en base (hors API) puis affiche sur le
  site public — verifie le comportement de secours cote rendu.

### 3.6 — Site public et cache
- Contenu publie puis repasse en brouillon : verifie qu'aucune version mise en cache
  (navigateur, CDN futur, `next: { revalidate: 60 }` deja en place) ne continue de le
  servir au-dela de la fenetre de revalidation. Documente la fenetre reelle
  observee.
- `generateStaticParams` sur `/solutions/[segment]` : confirme le comportement sur un
  slug ajoute apres le build (ISR) plutot qu'au build time.
- Sitemap et robots.txt des 3 apps : verifie qu'ils repondent correctement une fois
  deployes derriere le Nginx fourni (chemins relatifs vs absolus).

### 3.7 — Internationalisation et fuseaux horaires
- Organisation configuree avec un `timezone` different d'UTC : verifie que
  `scheduled_at` et `published_at` sont bien interpretes et affiches dans le fuseau
  de l'organisation, pas celui du serveur, partout ou une date est montree
  (dashboard, Kanban, site public, e-mails).
- Changement d'heure (DST) sur un fuseau qui le pratique : une publication
  programmee a 02h30 un jour de changement d'heure se comporte-t-elle correctement ?

### 3.8 — Resilience et experience en echec
- API indisponible au chargement du dashboard, de la mediatheque, du Kanban : chaque
  ecran doit degrader proprement vers son `ErrorState`, jamais un ecran blanc ou une
  exception non interceptee visible.
- Perte de connexion reseau pendant un upload en cours : le fichier partiellement
  envoye laisse-t-il une trace incoherente en base ou en stockage ?
- Soumission d'un formulaire avec une session expiree entre le chargement de la page
  et la soumission.

### 3.9 — Accessibilite en conditions reelles
- Passe un audit automatise (axe-core ou Lighthouse accessibilite) sur chaque route
  des 3 apps frontend, pas seulement une relecture de code.
- Parcours clavier complet, sans souris, du flux complet : inscription -> creation
  d'organisation -> creation de contenu -> transition Kanban -> upload media ->
  suppression de compte. Note chaque point de blocage.
- Verifie le contraste reel (pas suppose) de `text-muted` (#64748B) sur
  `surface-light` (#F8FAFC) a la taille de police la plus petite utilisee.

### 3.10 — Donnees a l'echelle
- Charge le Kanban avec plus de 20 contenus dans un seul statut (limite de
  pagination connue et deja documentee comme non geree) : confirme le comportement
  exact et corrige si c'est pire qu'un simple troncage silencieux.
- Mediatheque avec plusieurs centaines de fichiers : verifie le temps de reponse et
  la pagination reelle.
- Organisation avec plusieurs dizaines de membres : verifie l'ecran Membres.

---

## Phase 4 — Coherence inter-applications

- Les tokens de design (couleurs, rayons, ombres) sont dupliques dans les trois
  `globals.css`. Verifie qu'ils sont rigoureusement identiques aujourd'hui, et
  propose si cela vaut la peine de les extraire dans un package partage du
  monorepo plutot que de les laisser divergence possible a chaque modification
  future.
- Les composants `Button`, `Skeleton`, `FormField` sont dupliques entre admin-web et
  marketing-web avec un code quasi identique. Meme question : dette acceptable a ce
  stade, ou a mutualiser maintenant ?
- Verifie que les 3 favicons et metadonnees par defaut sont coherents une fois que
  le logo sera integre (voir `docs/marketing-web-screenshots-checklist.md`).

---

## Phase 5 — Audit de la suite de tests elle-meme

Un audit ne doit pas se fier aveuglement aux tests existants.

- Pour chaque fichier de test Pest, verifie qu'il echoue reellement quand on casse
  volontairement le code qu'il est cense proteger (desactive temporairement la
  logique testee, confirme l'echec, remets en place). Un test qui passe toujours
  meme quand la logique est cassee est un faux positif dangereux.
- Verifie la couverture reelle (`php artisan test --coverage` si Xdebug/PCOV
  disponible) et identifie les fichiers `app/` a 0% de couverture.
- Les scenarios E2E Playwright dependent d'un etat de donnees seed (comptes demo,
  organisations). Confirme qu'ils sont reellement isoles et rejouables sans residu
  d'une execution precedente (ex : les emails avec timestamp dans
  `full-flow.spec.ts` sont-ils suffisants pour garantir l'idempotence en CI ?).

---

## Phase 6 — Documentation et promesses du depot

- Verifie chaque commande donnee dans le `README.md` racine et dans les README des
  sous-apps : execute-la telle quelle sur une machine propre, pas seulement en se
  fiant a ce qui est ecrit.
- Verifie que chaque fichier `docs/decisions/ADR-*.md` correspond toujours au
  comportement reel du code (une decision actee peut avoir derive sans mise a jour
  de l'ADR correspondant).
- Verifie `CHANGELOG.md` : les limites connues listees sont-elles toujours exactes,
  ou certaines ont-elles ete corrigees depuis sans mise a jour du changelog (ou
  l'inverse : de nouvelles limites decouvertes durant cet audit doivent y etre
  ajoutees) ?

---

## Format du rapport final

Produis un document unique, structure ainsi, au fur et a mesure de l'audit :

```markdown
# Rapport d'audit Bindora — [date]

## Resume executif
[3-5 lignes : nombre de problemes trouves par gravite, etat general]

## Problemes critiques (corriges)
### [Titre court]
- **Ou :** fichier(s) concerne(s)
- **Probleme :** description precise, avec commande ou requete de reproduction
- **Impact :** consequence reelle si non corrige
- **Correction appliquee :** ce qui a change
- **Test ajoute :** fichier et nom du test

## Problemes moyens (corriges)
[meme structure]

## Problemes mineurs / dette technique (corriges ou documentes)
[meme structure, avec mention explicite "corrige" ou "documente pour plus tard"]

## Signale sans correction automatique (necessite une decision humaine)
[ex : conflit avec un ADR existant, ambiguite de regle metier]

## Ce qui a ete verifie et n'a rien revele
[liste courte, pour eviter de refaire cette verification inutilement plus tard]
```

Ne marque jamais un probleme "corrige" sans le test de non-regression correspondant
deja ecrit et passant.
