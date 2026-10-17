# Bindora - site marketing

Site vitrine public de Bindora CMS (`bindora.app`), distinct de `public-web` qui sert le
contenu publie par chaque organisation cliente (`*.bindora.app`).

## Installation locale

```bash
npm install
npm run dev
```

Le site est disponible sur `http://localhost:3000` (ou `:3002` via Docker Compose depuis
la racine du monorepo, pour eviter le conflit de port avec `admin-web`).

## Commandes

```bash
npm run lint          # eslint
npx tsc --noEmit       # verification des types
npm run build          # build de production
npx playwright test    # tests de fumee end to end (necessite le serveur demarre)
```

## Structure

- `src/app/` - une route par dossier, App Router
- `src/components/layout`, `marketing`, `ui`, `product`, `cookies` - composants par domaine
- `src/content/` - donnees separees des composants (navigation, pricing, faq, resources, solutions, homepage)
- `src/lib/` - utilitaires et constantes

## Points d attention connus

- Le logo Bindora n est pas encore integre (texte seul dans la navbar), a faire plus
  tard. La favicon par defaut de Next.js est donc toujours en place.
- Aucune image `og:image` n est definie pour la meme raison, a generer une fois le logo
  pret (voir `docs/screenshots-checklist.md` a la racine du monorepo).
- Le formulaire de contact n est pas relie a un envoi reel, conformement au perimetre de
  ce chantier (uniquement le frontend).
- Le honeypot anti-spam est present cote frontend mais n a pas de verification serveur
  ici, puisqu aucun backend n est relie a ce formulaire pour le moment.
