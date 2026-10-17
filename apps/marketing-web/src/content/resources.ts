export interface Resource {
  title: string;
  category: string;
  summary: string;
}

export const resources: Resource[] = [
  {
    title: "Mettre en place une relecture editoriale sans ralentir la publication",
    category: "Guide",
    summary: "Comment structurer un circuit de validation qui reste rapide pour une petite equipe.",
  },
  {
    title: "Texte alternatif : ce qu il faut savoir avant de publier une image",
    category: "Accessibilite",
    summary: "Pourquoi le texte alternatif est obligatoire sur Bindora des qu un contenu est public.",
  },
  {
    title: "Preparer une publication bilingue sans dupliquer le travail",
    category: "Traduction",
    summary: "Les principes qui guident la construction des fondations multilingues de Bindora.",
  },
  {
    title: "Comprendre les roles Bindora : qui peut faire quoi",
    category: "Guide",
    summary: "Un tour d horizon des roles disponibles et de leur usage recommande selon la taille de l equipe.",
  },
];
