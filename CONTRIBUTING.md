# Contribuer a Bindora

## Branches
- `main` : branche stable
- `develop` : integration
- `feature/nom-fonctionnalite`, `fix/nom-bug`, `docs/nom-document`, `chore/nom-tache`

## Commits (Conventional Commits)
```
feat(auth): ajouter la verification d email
fix(media): rejeter les types mime invalides
test(tenant): empecher l acces cross organisation
docs(readme): ajouter les instructions d installation
```

## Avant une pull request
- Les tests passent localement (`php artisan test`, `npm run test`)
- Le linter passe (`./vendor/bin/pint`, `npm run lint`)
- Aucun secret dans les fichiers commites
- La documentation est mise a jour si le comportement change
