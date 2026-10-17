export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

// labels naturels plutot que generiques, coherents avec le vocabulaire
// deja etabli dans admin-web et public-web
export const primaryNav: NavLink[] = [
  { label: "Produit", href: "/product", description: "Contenu, workflow, roles et publication" },
  { label: "Solutions", href: "/solutions", description: "Ecoles, ONG, medias locaux, PME" },
  { label: "Workflow", href: "/workflow", description: "Du brouillon a la publication" },
  { label: "Developpeurs", href: "/developers", description: "Architecture api-first" },
  { label: "Tarifs", href: "/pricing" },
  { label: "Securite", href: "/security" },
  { label: "A propos", href: "/about" },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Produit",
    links: [
      { label: "Vue d ensemble", href: "/product" },
      { label: "Workflow editorial", href: "/workflow" },
      { label: "Securite", href: "/security" },
      { label: "Tarifs", href: "/pricing" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Ecoles et centres de formation", href: "/solutions/schools" },
      { label: "ONG et associations", href: "/solutions/ngos" },
      { label: "Medias locaux", href: "/solutions/media" },
      { label: "PME et institutions", href: "/solutions/institutions" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { label: "Centre de ressources", href: "/resources" },
      { label: "Developpeurs", href: "/developers" },
      { label: "A propos", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Confidentialite", href: "/privacy" },
      { label: "Cookies", href: "/cookies" },
      { label: "Conditions d utilisation", href: "/terms" },
      { label: "Mentions legales", href: "/legal-notice" },
    ],
  },
];
