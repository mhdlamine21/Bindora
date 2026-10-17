export interface Solution {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  needs: string[];
  scenario: string;
}

export const solutions: Solution[] = [
  {
    slug: "schools",
    name: "Ecoles et centres de formation",
    tagline: "Des annonces validees avant d etre vues par les familles",
    description:
      "Les inscriptions, evenements et communications officielles passent par une relecture avant publication, sans dependre d un developpeur a chaque mise a jour.",
    needs: [
      "Publier une annonce d inscription en quelques minutes",
      "Faire valider un texte par la direction avant diffusion",
      "Garder un historique de ce qui a ete communique",
    ],
    scenario:
      "Inscriptions ouvertes pour la session 2027 : redigee par le charge de communication, relue par la direction, publiee avec une date de visibilite fixee.",
  },
  {
    slug: "ngos",
    name: "ONG et associations",
    tagline: "Une mise a jour relue collectivement avant d etre envoyee",
    description:
      "Les equipes associatives travaillent souvent a plusieurs sur un meme texte. Bindora rend cette collaboration visible, avec un etat clair pour chaque contenu.",
    needs: [
      "Eviter les versions contradictoires d un meme communique",
      "Savoir qui a relu et qui doit encore valider",
      "Publier au bon moment, pas avant",
    ],
    scenario:
      "Mise a jour du programme communautaire : 3 commentaires en attente avant l approbation finale par la coordinatrice.",
  },
  {
    slug: "media",
    name: "Medias locaux",
    tagline: "Preparer une publication bilingue sans perdre le fil",
    description:
      "Une redaction peut suivre l etat d un article en francais et le statut de sa traduction, sans fichier separe ni message perdu.",
    needs: [
      "Separer clairement redaction et traduction",
      "Programmer une publication a une heure precise",
      "Garder une trace des versions precedentes",
    ],
    scenario: "Traduction wolof : a relire, pendant que la version francaise est deja approuvee.",
  },
  {
    slug: "institutions",
    name: "PME et institutions",
    tagline: "Une vue d ensemble sur toute l activite editoriale",
    description:
      "Un administrateur garde une visibilite complete sur les contenus en cours, publies ou en attente, sans avoir a demander un point a chaque equipe.",
    needs: [
      "Centraliser la gestion de plusieurs types de contenu",
      "Attribuer des roles precis a chaque membre",
      "Suivre l activite recente en un coup d oeil",
    ],
    scenario:
      "Tableau de bord : 4 brouillons, 2 contenus en relecture, 1 publication programmee pour demain.",
  },
];
