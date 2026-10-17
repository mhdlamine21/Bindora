# Recommandations Lighthouse - site marketing

Ces recommandations sont issues d une revue manuelle du code, pas d une execution reelle
de Lighthouse : mon bac a sable n a pas d acces reseau a `fonts.googleapis.com`, ce qui
bloque le build de production ici. A executer reellement chez toi avec :

```bash
npm run build && npm run start
npx lighthouse http://localhost:3000 --view
```

## Performance
- Les polices Geist sont deja chargees via `next/font`, qui les auto-heberge et evite
  une requete externe au runtime (seul le build initial telecharge la police).
- Aucune image lourde n est utilisee pour le moment (tout est en HTML/CSS via
  `ProductMockup`), ce qui est deja tres favorable au score performance.
- Quand le logo et les images reelles seront integres : utiliser systematiquement
  `next/image`, jamais une balise `<img>` brute, pour beneficier du lazy loading et du
  redimensionnement automatique.
- Verifier la taille du bundle JS apres ajout de Framer Motion : n importer que les
  fonctions reellement utilisees, pas `import * as motion`.

## Accessibilite
- Deja fait : lien d evitement, focus visible global, labels explicites sur tous les
  champs de formulaire, `aria-expanded`/`aria-controls` sur le menu mobile et l accordeon
  FAQ, `role="dialog"` + `aria-modal` sur les modales.
- A verifier reellement au Lighthouse/axe : contraste exact du texte `text-muted`
  (`#64748B`) sur fond blanc et sur `--color-surface-light` (`#F8FAFC`) - devrait passer
  AA pour du texte standard, a confirmer pour du texte plus petit que 14px.
- Verifier la navigation complete au clavier sur `/pricing` (tableau comparatif) et
  `/developers` (liste de capacites).

## Bonnes pratiques
- HTTPS : a verifier une fois deploye, aucune dependance http:// en dur dans le code.
- Pas de console.error ni de dependance obsolete au moment de la redaction.

## SEO
- Deja fait : `sitemap.ts`, `robots.ts`, metadonnees par page, `title` template coherent,
  Open Graph de base.
- A faire des que le logo est pret : image Open Graph reelle (voir
  `docs/marketing-web-screenshots-checklist.md`), sans quoi le partage sur les reseaux
  sociaux affichera une carte sans visuel.
- Verifier qu aucune page n a de `meta description` dupliquee une fois le contenu final
  relu par une personne non technique.
