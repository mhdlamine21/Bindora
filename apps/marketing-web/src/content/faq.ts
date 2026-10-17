export interface FaqItem {
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    question: "Bindora remplace-t-il WordPress ou Contentful ?",
    answer:
      "Non. Bindora resout un besoin precis : la publication collaborative avec relecture obligatoire pour des organisations qui n ont pas d equipe technique dediee.",
  },
  {
    question: "Est-ce que la facturation est active ?",
    answer:
      "Pas encore. Les paliers affiches sur la page tarifs sont un contenu de demonstration, aucun paiement n est traite aujourd hui.",
  },
  {
    question: "Quelles langues sont prises en charge ?",
    answer:
      "L interface est en francais. Les fondations multilingues (francais et wolof pour le contenu) sont prevues pour la V2.",
  },
  {
    question: "Comment sont isolees les donnees entre organisations ?",
    answer:
      "Chaque organisation est strictement separee des autres au niveau de la base de donnees, verifie a chaque requete. Voir la page securite pour le detail.",
  },
  {
    question: "Puis-je deja utiliser l API ?",
    answer:
      "Une API REST existe et alimente deja les applications Bindora. Une documentation publique et des cles d API dediees sont prevues pour la V3.",
  },
];
