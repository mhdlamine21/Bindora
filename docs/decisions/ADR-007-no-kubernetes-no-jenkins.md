# ADR-007 - Pas de Kubernetes, pas de Jenkins, a ce stade

## Contexte

Bindora est un projet SaaS au stade MVP, initialement deploye pour des organisations pilotes
sans charge distribuee massive a ce stade. La question de l orchestration de
conteneurs et de l outillage CI se pose naturellement a l heure du deploiement.

## Decision

- Pas de Kubernetes : un seul VPS avec Docker Compose suffit integralement a la
  charge actuelle et a l echelle prevue a court terme.
- Pas de Jenkins : GitHub Actions couvre integration continue et deploiement
  continu sans infrastructure CI supplementaire a heberger et maintenir.

## Justification detaillee

Kubernetes resout des problemes que Bindora n a pas aujourd hui : repartition de
charge entre plusieurs noeuds, auto scaling horizontal reactif, orchestration de
dizaines de services independants. Bindora est un monolithe modulaire (ADR-001)
avec 4 conteneurs applicatifs et 3 services d infrastructure : la complexite
operationnelle de kubernetes (control plane, ingress controller, gestion des
secrets, observabilite distribuee) depasserait largement le benefice reel a cette
echelle, et ajouterait une charge de maintenance qu un porteur de projet solo ne
peut pas absorber correctement.

Jenkins demanderait d heberger et de maintenir un serveur supplementaire (mises a
jour de securite, plugins, stockage des artefacts) pour un gain nul par rapport a
GitHub Actions, deja integre au depot et sans serveur a gerer.

## Consequences

- Deploiement simple et reproductible : un seul VPS, `docker compose -f
  docker-compose.prod.yml up -d`.
- Limite assumee : pas de bascule automatique en cas de panne du vps, pas de montee
  en charge horizontale automatique. Un redemarrage manuel ou un vps de secours
  documente suffit au risque reel actuel.
- Voir `docs/architecture/scaling-roadmap.md` pour le chemin d evolution si la
  charge reelle venait a le justifier.

## Quand reconsiderer cette decision

- Si Bindora accueille des organisations clientes reelles avec un trafic
  significatif et une exigence de disponibilite forte.
- Si plus d un developpeur rejoint le projet et qu une plateforme de deploiement
  partagee devient necessaire.
- Revoir alors en premier un PaaS managé (Railway, Render, Fly.io) avant
  kubernetes directement : il existe une marche intermediaire entre un vps unique
  et un cluster kubernetes complet.

## Alternatives rejetees
- Kubernetes (k3s ou managed) : ecarte pour les raisons ci dessus.
- Jenkins : ecarte, GitHub Actions suffit.
- Docker Swarm : alternative plus legere que kubernetes, non retenue faute de
  besoin de multi-noeuds reel aujourd hui, mais plus proche d etre justifiee que
  kubernetes si un jour un deuxieme vps est necessaire.
