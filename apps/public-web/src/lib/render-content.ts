import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import DOMPurify from "isomorphic-dompurify";

// dette technique signalee en phase 6, fermee ici : convertit le contenu
// tiptap stocke en json (decision actee au grill) en html, puis sanitize
// strictement avant tout rendu public, protection xss explicite exigee
// par le document initial
const ALLOWED_TAGS = [
  "p",
  "h1",
  "h2",
  "h3",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "a",
  "blockquote",
  "code",
  "pre",
  "br",
];

export function renderTiptapToSafeHtml(content: unknown): string {
  if (!content || typeof content !== "object") return "";

  let rawHtml: string;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rawHtml = generateHTML(content as any, [StarterKit]);
  } catch {
    // contenu json malforme ou incompatible, on n affiche rien plutot
    // que de risquer une erreur de rendu cote serveur
    return "";
  }

  // "a" reste dans la liste pour quand l extension tiptap link sera
  // ajoutee a l editeur (pas encore le cas), aucun lien n est genere
  // aujourd hui par contentwditor.tsx qui n utilise que starterkit
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ["href"],
  });
}
