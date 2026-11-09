"use client";

import { useState } from "react";
import { useEditor, EditorContent, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Minus,
  Undo2,
  Redo2,
  Pilcrow,
  Code2,
  Image as ImageIcon,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ContentEditorProps {
  initialContent: JSONContent | null;
  onChange: (content: JSONContent) => void;
  editable: boolean;
}

export function ContentEditor({ initialContent, onChange, editable }: ContentEditorProps) {
  const [showImagePrompt, setShowImagePrompt] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [showLinkPrompt, setShowLinkPrompt] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: [StarterKit, ImageExtension],
    content: initialContent ?? "",
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  if (!editor) return null;

  const text = editor.getText();
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 200));

  function handleInsertImage() {
    if (!imageUrl.trim() || !editor) return;
    editor
      .chain()
      .focus()
      .setImage({ src: imageUrl.trim(), alt: imageAlt.trim() || "Illustration" })
      .run();
    setImageUrl("");
    setImageAlt("");
    setShowImagePrompt(false);
  }

  function handleInsertLink() {
    if (!editor) return;
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
      setShowLinkPrompt(false);
      return;
    }
    editor.chain().focus().setLink({ href: linkUrl.trim() }).run();
    setLinkUrl("");
    setShowLinkPrompt(false);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600/10 transition-all">
      {editable && (
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-slate-50/90 px-3 py-2 backdrop-blur-xs">
          {/* Groupe Titres & Paragraphe */}
          <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200">
            <ToolbarButton
              active={editor.isActive("paragraph") && !editor.isActive("heading")}
              onClick={() => editor.chain().focus().setParagraph().run()}
              label="Texte normal"
              title="Paragraphe (Normal)"
            >
              <Pilcrow size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("heading", { level: 1 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              label="Titre 1"
              title="Grand Titre (H1)"
            >
              <Heading1 size={15} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("heading", { level: 2 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              label="Titre 2"
              title="Sous-titre (H2)"
            >
              <Heading2 size={15} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("heading", { level: 3 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              label="Titre 3"
              title="Section (H3)"
            >
              <Heading3 size={15} aria-hidden="true" />
            </ToolbarButton>
          </div>

          {/* Groupe Formatage Inline */}
          <div className="flex items-center gap-0.5 px-1.5 border-r border-slate-200">
            <ToolbarButton
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              label="Gras (Ctrl+B)"
              title="Gras"
            >
              <Bold size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              label="Italique (Ctrl+I)"
              title="Italique"
            >
              <Italic size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("strike")}
              onClick={() => editor.chain().focus().toggleStrike().run()}
              label="Barré"
              title="Barré"
            >
              <Strikethrough size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("code")}
              onClick={() => editor.chain().focus().toggleCode().run()}
              label="Code en ligne"
              title="Code en ligne"
            >
              <Code size={14} aria-hidden="true" />
            </ToolbarButton>
          </div>

          {/* Groupe Listes & Blocs */}
          <div className="flex items-center gap-0.5 px-1.5 border-r border-slate-200">
            <ToolbarButton
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              label="Liste à puces"
              title="Liste à puces"
            >
              <List size={15} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              label="Liste numérotée"
              title="Liste numérotée"
            >
              <ListOrdered size={15} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              label="Citation"
              title="Citation en exergue"
            >
              <Quote size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("codeBlock")}
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              label="Bloc de code"
              title="Bloc de code préformaté"
            >
              <Code2 size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={false}
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              label="Séparateur horizontal"
              title="Ligne de séparation"
            >
              <Minus size={15} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("link") || showLinkPrompt}
              onClick={() => {
                setShowImagePrompt(false);
                setShowLinkPrompt((v) => !v);
              }}
              label="Insérer un lien"
              title="Insérer un lien hypertexte"
            >
              <LinkIcon size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={showImagePrompt}
              onClick={() => {
                setShowLinkPrompt(false);
                setShowImagePrompt((v) => !v);
              }}
              label="Insérer une image"
              title="Insérer une image dans l article"
            >
              <ImageIcon size={14} aria-hidden="true" />
            </ToolbarButton>
          </div>

          {/* Groupe Historique Undo / Redo */}
          <div className="flex items-center gap-0.5 pl-1.5">
            <ToolbarButton
              active={false}
              disabled={!editor.can().undo()}
              onClick={() => editor.chain().focus().undo().run()}
              label="Annuler (Ctrl+Z)"
              title="Annuler"
            >
              <Undo2 size={14} aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton
              active={false}
              disabled={!editor.can().redo()}
              onClick={() => editor.chain().focus().redo().run()}
              label="Rétablir (Ctrl+Y)"
              title="Rétablir"
            >
              <Redo2 size={14} aria-hidden="true" />
            </ToolbarButton>
          </div>
        </div>
      )}

      {editable && showLinkPrompt && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://codezonesn.com/..."
            className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleInsertLink}
            className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Appliquer le lien
          </button>
        </div>
      )}

      {editable && showImagePrompt && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="URL de l image (ex: depuis Médiathèque)..."
            className="flex-1 min-w-44 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
          />
          <input
            type="text"
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
            placeholder="Texte alternatif (Alt)..."
            className="w-40 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleInsertImage}
            className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
          >
            Insérer l image
          </button>
        </div>
      )}

      {/* Surface d'écriture confortable avec typographie Gutenberg */}
      <EditorContent
        editor={editor}
        className="prose prose-slate max-w-none px-6 py-5 text-slate-800 [&_.ProseMirror]:min-h-64 [&_.ProseMirror]:outline-none [&_.ProseMirror_h1]:text-2xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h2]:text-xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h3]:text-lg [&_.ProseMirror_h3]:font-medium [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-indigo-600 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_blockquote]:text-slate-600 [&_.ProseMirror_pre]:bg-slate-900 [&_.ProseMirror_pre]:text-slate-100 [&_.ProseMirror_pre]:p-3 [&_.ProseMirror_pre]:rounded-lg"
      />

      {/* Barre d'état de document (statistiques de rédaction) */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span>{words} {words > 1 ? "mots" : "mot"}</span>
          <span>•</span>
          <span>{chars} caractères</span>
        </span>
        <span className="flex items-center gap-1.5 font-medium text-slate-600">
          <span>~{readingTimeMinutes} min de lecture</span>
        </span>
      </div>
    </div>
  );
}

function ToolbarButton({
  active,
  disabled = false,
  onClick,
  label,
  title,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={title ?? label}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-md transition-all cursor-pointer",
        active
          ? "bg-indigo-100 text-indigo-700 font-semibold shadow-xs"
          : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
        disabled && "opacity-35 cursor-not-allowed hover:bg-transparent"
      )}
    >
      {children}
    </button>
  );
}
