export interface WorkflowStepData {
  key: string;
  label: string;
  description: string;
}

// les 7 etats exacts du contentworkflow backend, jamais invente de
// terminologie differente de celle reellement implementee
export const workflowSteps: WorkflowStepData[] = [
  { key: "draft", label: "Brouillon", description: "L auteur redige et enregistre son avancee" },
  { key: "in_review", label: "Relecture", description: "Soumis a un relecteur de l organisation" },
  { key: "changes_requested", label: "Modifications", description: "Des ajustements sont demandes" },
  { key: "approved", label: "Approuve", description: "Le contenu est pret pour publication" },
  { key: "scheduled", label: "Programme", description: "Une date de publication est fixee" },
  { key: "published", label: "Publie", description: "Visible sur le site de l organisation" },
];

export interface MessyItem {
  source: string;
  text: string;
}

// la realite desordonnee, concrete et specifique plutot qu une liste
// generique de pain points
export const messyReality: MessyItem[] = [
  { source: "WhatsApp", text: "Dis, tu as la derniere version de l annonce ?" },
  { source: "Document Word", text: "annonce_rentree_FINAL_v3_corrige.docx" },
  { source: "Tableur partage", text: "Qui a valide la ligne 14 ?" },
  { source: "E-mail", text: "Objet : RE: RE: FW: a publier urgence" },
];

export interface TeamScenario {
  role: string;
  organization: string;
  scenario: string;
}

export const teamScenarios: TeamScenario[] = [
  {
    role: "Charge de communication",
    organization: "Centre de formation",
    scenario:
      "Publie une annonce d inscription, visible uniquement une fois relue par la direction.",
  },
  {
    role: "Equipe associative",
    organization: "Association communautaire",
    scenario:
      "Relit collectivement une mise a jour avant sa diffusion aux membres.",
  },
  {
    role: "Redacteur en chef",
    organization: "Media local",
    scenario:
      "Prepare un article en francais, avec sa traduction wolof encore a relire.",
  },
  {
    role: "Administrateur d organisation",
    organization: "Institution",
    scenario:
      "Garde une vue d ensemble sur ce qui est publie, programme ou en attente.",
  },
];

export interface ProductArea {
  eyebrow: string;
  title: string;
  description: string;
  status: "mvp" | "v2" | "v3";
}

export const productAreas: ProductArea[] = [
  {
    eyebrow: "Contenu structure",
    title: "Articles, pages, annonces et evenements, dans un seul espace",
    description:
      "Chaque contenu appartient a une organisation, avec son statut, sa categorie et son historique de revision.",
    status: "mvp",
  },
  {
    eyebrow: "Roles et permissions",
    title: "Chaque personne voit exactement ce qui la concerne",
    description:
      "Auteur, relecteur, editeur, administrateur : les droits sont verifies a chaque action, jamais supposes.",
    status: "mvp",
  },
  {
    eyebrow: "Mediatheque securisee",
    title: "Des images et documents verifies avant stockage",
    description:
      "Chaque fichier est controle avant d etre accessible, avec un texte alternatif requis pour toute publication.",
    status: "mvp",
  },
  {
    eyebrow: "Fondations multilingues",
    title: "Preparer une traduction sans bloquer la publication",
    description:
      "Le statut de traduction (a faire, en cours, a relire) est pense des maintenant dans l architecture.",
    status: "v2",
  },
];
