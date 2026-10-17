"use client";

import { useEditor, EditorContent, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, Heading2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ContentEditorProps {
  initialContent: JSONContent | null;
  onChange: (content: JSONContent) => void;
  editable: boolean;
}

// stockage json structure (pas html), decision actee au grill : facilite
// la sanitization et le versionnage, conversion html uniquement au rendu
// public, voir docs/architecture/overview.md
export function ContentEditor({ initialContent, onChange, editable }: ContentEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent ?? "",
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  if (!editor) return null;

  return (
    <div className="rounded-md border border-border">
      {editable && (
        <div className="flex gap-1 border-b border-border p-1.5">
          <ToolbarButton
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            label="Titre"
          >
            <Heading2 size={15} aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
            label="Gras"
          >
            <Bold size={15} aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            label="Italique"
          >
            <Italic size={15} aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            label="Liste a puces"
          >
            <List size={15} aria-hidden="true" />
          </ToolbarButton>
        </div>
      )}

      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none px-3 py-2 text-text-slate [&_.ProseMirror]:min-h-[180px] [&_.ProseMirror]:outline-none"
      />
    </div>
  );
}

function ToolbarButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "rounded p-1.5 text-text-muted hover:bg-surface-light",
        active && "bg-surface-light text-indigo"
      )}
    >
      {children}
    </button>
  );
}
