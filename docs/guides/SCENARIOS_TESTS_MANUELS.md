# 🧪 Scénarios de Tests Manuels en Local - Bindora CMS

Ce guide vous permet de tester pas à pas **toutes les fonctionnalités, menus, options et boutons récemment ajoutés** sur votre machine locale afin de vérifier que tout fonctionne à 100 %.

---

## 🌐 0. Rappel des Adresses des Services Actifs

| Service            | Rôle                                | URL Locale                |
| ------------------ | ----------------------------------- | ------------------------- |
| **Studio Admin**   | Back-office d édition & paramétrage | **http://localhost:3000** |
| **Portail Public** | Site web public de l organisation   | **http://localhost:3001** |
| **Site Vitrine**   | Page marketing & À propos           | **http://localhost:3002** |
| **API Backend**    | API REST Laravel 11                 | **http://127.0.0.1:8000** |

---

## 📋 Scénario 1 : Navigation, Mode Sombre & Contexte Organisation

1. **Ouvrir le Studio Admin :**
   - Rendez-vous sur [http://localhost:3000](http://localhost:3000).
   - Connectez-vous avec vos identifiants administrateur.
2. **Tester le Mode Sombre / Clair :**
   - Cliquez sur l interrupteur soleil/lune dans l en-tête (en haut à droite).
   - **Résultat attendu :** L interface bascule instantanément sans flash blanc. Le choix est sauvegardé pour les rechargements.
3. **Tester l En-tête Dynamique (Breadcrumb & Titre) :**
   - Naviguez entre _Vue d ensemble_, _Contenus_, _Médiathèque_, _Équipe_, _Centre RGPD_ et _Paramètres_.
   - **Résultat attendu :** Le fil d Ariane et le titre reflètent la page active.
4. **Tester le Badge d Organisation & Changement de tenant :**
   - Regardez le badge dans le header : il affiche le nom de votre organisation active avec une pastille verte (et un sélecteur déroulant si vous appartenez à plusieurs organisations).
5. **Tester la Barre de Recherche Globale :**
   - Tapez `Ctrl+K` : le focus se place directement dans la barre de recherche.
   - Saisissez un mot-clé (ex: `devops` ou `test`) et appuyez sur `Entrée`.
   - **Résultat attendu :** Vous êtes redirigé vers la page `/contents?search=...` avec le filtre de recherche pré-rempli.
6. **Tester le Lien "Portail public" :**
   - Cliquez sur le bouton _"Portail public"_ dans l en-tête ou _"Voir le site en direct"_ dans la barre latérale.
   - **Résultat attendu :** Le portail public s ouvre dans un nouvel onglet avec le bon slug d organisation (`http://localhost:3001?org=...`).

---

## 📝 Scénario 2 : Création & Rédaction d un Article (TipTap Gutenberg)

1. **Création en un clic :**
   - Cliquez sur le bouton noir **"+ Créer un contenu"** dans le header ou le bouton **"Nouveau"** dans `/contents`.
   - **Résultat attendu :** Le volet latéral _ContentSheet_ s ouvre.
2. **Édition du Titre & Slug automatique :**
   - Tapez un titre : `Architecture Microservices avec Laravel et Next.js`.
   - Observez le champ slug : il se génère automatiquement en `architecture-microservices-avec-laravel-et-next-js`.
   - Sélectionnez le format : `Article de blog`.
3. **Rédaction dans le corps d article (TipTap) :**
   - Écrivez du texte dans la zone de rédaction.
   - Testez les boutons de mise en forme de la barre d outils :
     - Titre H2 et H3
     - Gras, Italique, Barré
     - Liste à puces et Liste ordonnée
     - Citation en exergue
     - Bloc de code
   - Cliquez sur le bouton **"Lien"** : saisissez `https://codezonesn.com` et appliquez.
4. **Onglet "Taxonomies & SEO" :**
   - Basculez sur le 2ème onglet du volet.
   - Créez une nouvelle catégorie rapide (ex: `Tutoriels`) et cliquez sur **"Ajouter"**.
   - Créez un tag rapide (ex: `NextJS` ou `Architecture`) et cliquez sur **"Créer tag"**.
   - Cliquez sur le tag pour l associer (il passe en bleu actif).
   - Renseignez un titre SEO et une description SEO : observez la prévisualisation Google / OpenGraph en bas.
5. **Enregistrement :**
   - Cliquez sur **"Créer le brouillon"**.
   - **Résultat attendu :** Le panneau se ferme, l article apparaît dans la colonne _Brouillon_ de la vue Kanban et dans la liste.

---

## 🔄 Scénario 3 : Workflow de Relecture & Publication

1. **Passage en Relecture :**
   - Sur la carte de l article, ouvrez le sélecteur d action ou cliquez sur la carte pour rouvrir le volet.
   - Dans l onglet _Workflow & Historique_, sélectionnez **"Passer à : Relecture"**.
   - Ajoutez une note facultative : _"Prêt pour validation"_.
   - **Résultat attendu :** L article glisse dans la colonne _Relecture_.
2. **Approbation & Publication :**
   - Passez l article à l état **"Approuvé"**, puis **"Publié"**.
   - **Résultat attendu :** L article se place dans la colonne _Publié_. Un bouton avec une icône de lien externe apparaît sur la carte pour aller le voir en direct.

---

## 🌍 Scénario 4 : Portail Public & Rendu Visuel

1. **Consulter l accueil du portail :**
   - Rendez-vous sur [http://localhost:3001](http://localhost:3001).
   - **Résultat attendu :**
     - Le nom réel de votre organisation s affiche dans l en-tête.
     - L article publié est affiché dans la liste avec sa catégorie, son temps de lecture estimé et la date.
     - Les filtres par Catégorie et Tag (pilules) sont cliquables en haut.
     - Une barre de recherche d articles est disponible.
2. **Consulter la page détaillée de l article :**
   - Cliquez sur l article.
   - **Résultat attendu :**
     - L URL est `/articles/architecture-microservices-avec-laravel-et-next-js`.
     - Le titre, l auteur, le temps de lecture, le fil d Ariane et la catégorie sont présents.
     - Le contenu TipTap est fidèlement rendu (titres, blocs de code avec syntaxe, listes, liens cliquables).
     - Le pied de page contient les mentions légales, CGU, cookies et RGPD.

---

## 🖼️ Scénario 5 : Médiathèque & Copie d URL

1. **Accéder à la Médiathèque :**
   - Sur le studio admin, cliquez sur **"Médiathèque S3"** dans la barre latérale.
2. **Envoyer un fichier image :**
   - Faites glisser ou sélectionnez une image (PNG ou JPG).
   - Choisissez visibilité `Public` et donnez un texte alternatif (Alt).
   - Observez la jauge de progression réelle pendant l envoi.
3. **Bouton Copier l URL :**
   - Sur la vignette du média téléversé, cliquez sur le bouton **"URL"**.
   - **Résultat attendu :** Le bouton affiche brièvement _"Copié"_ et l URL stable `/api/v1/public/media/...` est dans votre presse-papiers.
4. **Vérifier la jauge de stockage :**
   - Regardez dans la barre latérale de gauche le bloc _Stockage MinIO_ : la barre et le volume en Mo/Ko se mettent à jour automatiquement.

---

## ⚙️ Scénario 6 : Paramètres du CMS & SDK Headless

1. **Accéder aux Paramètres :**
   - Cliquez sur votre avatar/nom en haut à droite, puis sélectionnez **"Paramètres du CMS"** dans le menu déroulant.
2. **Mettre à jour l Organisation :**
   - Modifiez le nom ou la couleur principale de votre portail, puis cliquez sur _"Enregistrer l organisation"_.
3. **Gérer les Taxonomies :**
   - Ajoutez ou supprimez des catégories et des tags dans la carte dédiée.
4. **Tester le Connecteur Headless (Snippet Frontend Externe) :**
   - Regardez la carte **"Connecteur Headless CMS"** :
   - Cliquez sur le bouton **"Copier le SDK"**.
   - **Résultat attendu :** Le snippet de code TypeScript prêt pour votre frontend externe (blog personnel, site vitrine, application mobile) est copié avec votre slug d organisation pré-rempli !
5. **Tester l API Headless depuis le terminal (curl ou PowerShell) :**
   ```bash
   curl -H "X-Organization-Slug: votre-slug" http://127.0.0.1:8000/api/v1/public/contents
   ```
   **Résultat attendu :** Vous recevez un JSON propre contenant vos articles publiés, sans fuite d email d auteur et prêt à être affiché sur n importe quel frontend externe.
