# Feuille de route de scalabilite

Ce document ne decrit rien d implemente aujourd hui. Il existe pour montrer que la
trajectoire d evolution a ete pensee des la conception, sans sur-ingenierie
premature (voir ADR-001, ADR-007).

## Etape actuelle : un seul VPS

Docker Compose, tous les services sur une seule machine. Limite reelle : la panne
du VPS coupe tout. Capacite estimee : quelques dizaines d organisations actives
simultanees sans optimisation particuliere, largement suffisant pour l usage
portfolio et une premiere phase commerciale reelle.

## Etape suivante si la charge le justifie : separation des couches

1. **Base de donnees managee** (ex : une offre MySQL managee chez le meme
   hebergeur) plutot qu un conteneur MySQL sur le meme VPS que l application.
   Premier gain : les sauvegardes et la haute disponibilite deviennent la
   responsabilite de l hebergeur plutot qu un script maison
   (`infra/scripts/backup.sh`).
2. **Redis manage** separement, meme raisonnement.
3. **Stockage objet externe** (le code est deja ecrit pour s adapter a n importe
   quel stockage compatible s3 via le driver filesystem laravel, voir
   `config/filesystems.php` - changer de MinIO self-hosted vers un vrai S3 ou
   equivalent ne demande aucun changement de code applicatif).

A ce stade, le VPS applicatif ne porte plus que l API et les 3 apps Next.js,
devenant stateless et donc horizontalement duplicable.

## Etape suivante : plusieurs instances applicatives

Une fois l application stateless (sessions deja via cookie signe, cache et queues
deja sur Redis externe), dupliquer le conteneur API derriere un load balancer
devient trivial, sans migration de code. C est le moment naturel ou un
orchestrateur commence a se justifier reellement - et meme alors, un PaaS managé
(Railway, Render, Fly.io) ou Docker Swarm couvrent largement le besoin avant qu un
vrai cluster Kubernetes ne devienne necessaire (voir ADR-007).

## Ce qui ne changera probablement jamais

- Le modele multi-tenant shared-schema (ADR-004) : changer vers une base par
  tenant est une migration lourde a eviter tant que l isolation applicative
  suffit, voir les tests d isolation cross-tenant qui en sont la garantie.
- Le monolithe modulaire (ADR-001) : une decomposition en microservices ne
  deviendrait pertinente qu avec plusieurs equipes travaillant independamment sur
  des domaines distincts, scenario tres eloigne de l etat actuel du projet.
