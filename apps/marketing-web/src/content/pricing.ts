export interface PricingPlan {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

// contenu de demonstration : la facturation n est pas implementee,
// rappele explicitement sur la page /pricing, exigence du document
export const pricingPlans: PricingPlan[] = [
  {
    name: "Free",
    price: "0",
    description: "Pour decouvrir Bindora avec une organisation de demonstration.",
    features: ["1 organisation", "Jusqu a 3 membres", "50 contenus", "Mediatheque 500 Mo"],
    cta: "Explorer la demo",
  },
  {
    name: "Starter",
    price: "-",
    description: "Pour une petite equipe editoriale qui publie regulierement.",
    features: ["1 organisation", "Jusqu a 10 membres", "Contenus illimites", "Mediatheque 5 Go"],
    cta: "Rejoindre la liste d attente",
    highlighted: true,
  },
  {
    name: "Organisation",
    price: "-",
    description: "Pour plusieurs equipes avec des roles et besoins varies.",
    features: [
      "1 organisation",
      "Membres illimites",
      "Mediatheque 20 Go",
      "Traductions (V2)",
    ],
    cta: "Rejoindre la liste d attente",
  },
  {
    name: "Enterprise",
    price: "Sur devis",
    description: "Pour un besoin specifique d integration ou de volumetrie.",
    features: ["Plusieurs organisations", "Support prioritaire", "API et webhooks (V3)"],
    cta: "Nous contacter",
  },
];

export interface ComparisonRow {
  feature: string;
  free: string;
  starter: string;
  organization: string;
  enterprise: string;
}

export const comparisonRows: ComparisonRow[] = [
  { feature: "Membres", free: "3", starter: "10", organization: "Illimites", enterprise: "Illimites" },
  { feature: "Contenus", free: "50", starter: "Illimites", organization: "Illimites", enterprise: "Illimites" },
  { feature: "Mediatheque", free: "500 Mo", starter: "5 Go", organization: "20 Go", enterprise: "Sur devis" },
  { feature: "Roles et permissions", free: "Oui", starter: "Oui", organization: "Oui", enterprise: "Oui" },
  { feature: "Traductions (V2)", free: "Non", starter: "Non", organization: "Oui", enterprise: "Oui" },
  { feature: "API et webhooks (V3)", free: "Non", starter: "Non", organization: "Non", enterprise: "Oui" },
];
