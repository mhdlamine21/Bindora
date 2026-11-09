import { Node, mergeAttributes } from "@tiptap/core";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import sanitizeHtml from "sanitize-html";

const ImageNode = Node.create({
  name: "image",
  group: "block",
  inline: false,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
    };
  },
  parseHTML() {
    return [{ tag: "img[src]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["img", mergeAttributes(HTMLAttributes)];
  },
});

// Convertit le contenu tiptap stocke en json en html, puis sanitize
// strictement avant tout rendu public : protection xss serveur garantie
// sans dependance jsdom fragile en ssr
const ALLOWED_TAGS = [
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "strong",
  "em",
  "s",
  "del",
  "ul",
  "ol",
  "li",
  "a",
  "blockquote",
  "code",
  "pre",
  "hr",
  "br",
  "img",
];

export function renderTiptapToSafeHtml(content: unknown): string {
  if (!content || typeof content !== "object") return "";

  let rawHtml: string;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rawHtml = generateHTML(content as any, [StarterKit, ImageNode]);
  } catch {
    // contenu json malforme ou incompatible, on n affiche rien plutot
    // que de risquer une erreur de rendu cote serveur
    return "";
  }

  return sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title"],
    },
  });
}
