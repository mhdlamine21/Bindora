# 🔌 Guide d Intégration : Connecter Bindora à CodeZoneSN (Option B)

Ce guide technique vous explique pas à pas comment connecter votre projet **CodeZoneSN** à **Bindora CMS** pour gérer tout votre blog sans toucher au code ni redéployer votre site.

---

## 🎯 Architecture du Flux

```mermaid
flowchart LR
    A["Rédacteur / Auteur<br/>(Studio Bindora)"] -->|Publie un article| B["API Bindora<br/>(Laravel REST)"]
    B -->|GET /public/contents<br/>X-Organization-Slug: codezonesn| C["CodeZoneSN<br/>(Frontend Next.js)"]
    C -->|Affichage dynamique| D["Lecteurs du Blog<br/>(codezonesn.com/blog)"]
```

---

## 1. Variables d Environnement dans CodeZoneSN

Dans votre projet `CodeZoneSN`, ouvrez (ou créez) le fichier `.env.local` et ajoutez :

```env
# URL de l API Bindora (en dev local ou votre URL de production)
NEXT_PUBLIC_BINDORA_API_URL=http://localhost:8000/api/v1

# Identifiant de votre organisation dans Bindora
NEXT_PUBLIC_BINDORA_ORG_SLUG=codezonesn
```

---

## 2. Le Client API Headless (`lib/bindora-cms.ts`)

Créez le fichier `src/lib/bindora-cms.ts` dans **CodeZoneSN** :

```typescript
// src/lib/bindora-cms.ts

const API_URL =
  process.env.NEXT_PUBLIC_BINDORA_API_URL ?? "http://localhost:8000/api/v1";
const ORG_SLUG = process.env.NEXT_PUBLIC_BINDORA_ORG_SLUG ?? "codezonesn";

export interface BlogPost {
  id: number;
  type: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown; // Format JSON TipTap
  cover_image_path: string | null;
  seo_title: string | null;
  seo_description: string | null;
  reading_time?: number;
  published_at: string;
  author: { id: number; name: string } | null;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
}

export interface BlogListResponse {
  data: BlogPost[];
  meta: { current_page: number; last_page: number; total: number };
}

// Fonction générique de requête avec X-Organization-Slug
async function fetchFromBindora<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/public${endpoint}`, {
      ...options,
      headers: {
        Accept: "application/json",
        "X-Organization-Slug": ORG_SLUG,
        ...options.headers,
      },
      next: { revalidate: 60 }, // Cache Next.js ISR : 60 secondes
    });

    if (!res.ok) {
      console.warn(`[Bindora API] Erreur ${res.status} sur ${endpoint}`);
      return null;
    }

    return (await res.json()) as T;
  } catch (error) {
    console.error("[Bindora API] Échec de connexion :", error);
    return null;
  }
}

// 1. Récupérer la liste des articles avec filtres éventuels
export async function getBlogPosts(params?: {
  category?: string;
  tag?: string;
  search?: string;
  page?: number;
}): Promise<BlogPost[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.tag) query.set("tag", params.tag);
  if (params?.search) query.set("search", params.search);
  if (params?.page) query.set("page", params.page.toString());

  const qs = query.toString();
  const res = await fetchFromBindora<BlogListResponse>(
    `/contents${qs ? `?${qs}` : ""}`,
  );
  return res?.data ?? [];
}

// 2. Récupérer un article unique par son slug
export async function getBlogPostBySlug(
  slug: string,
): Promise<BlogPost | null> {
  const res = await fetchFromBindora<{ data: BlogPost }>(
    `/contents/${encodeURIComponent(slug)}`,
  );
  return res?.data ?? null;
}

// 3. Récupérer les catégories actives
export async function getBlogCategories(): Promise<
  { id: number; name: string; slug: string }[]
> {
  const res = await fetchFromBindora<{
    data: { id: number; name: string; slug: string }[];
  }>("/categories");
  return res?.data ?? [];
}

// 4. Récupérer les tags actifs
export async function getBlogTags(): Promise<
  { id: number; name: string; slug: string }[]
> {
  const res = await fetchFromBindora<{
    data: { id: number; name: string; slug: string }[];
  }>("/tags");
  return res?.data ?? [];
}
```

---

## 3. Rendu Sécurisé du Contenu TipTap (`lib/render-article.ts`)

Pour convertir le JSON généré par l éditeur de Bindora en HTML stylisé et protégé contre les failles XSS :

1. Installez les packages dans **CodeZoneSN** :

   ```bash
   npm install @tiptap/core @tiptap/html @tiptap/starter-kit sanitize-html
   npm install -D @types/sanitize-html
   ```

2. Créez `src/lib/render-article.ts` :

   ```typescript
   import { generateHTML } from "@tiptap/html";
   import StarterKit from "@tiptap/starter-kit";
   import sanitizeHtml from "sanitize-html";

   export function renderArticleContent(content: unknown): string {
     if (!content || typeof content !== "object") return "";

     try {
       // eslint-disable-next-line @typescript-eslint/no-explicit-any
       const rawHtml = generateHTML(content as any, [StarterKit]);
       return sanitizeHtml(rawHtml, {
         allowedTags: [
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
         ],
         allowedAttributes: {
           a: ["href", "target", "rel"],
           img: ["src", "alt", "title"],
         },
       });
     } catch {
       return "";
     }
   }
   ```

---

## 4. Page Liste du Blog (`src/app/blog/page.tsx`)

```tsx
// src/app/blog/page.tsx
import Link from "next/link";
import { getBlogPosts, getBlogCategories } from "@/lib/bindora-cms";

export const metadata = {
  title: "Blog & Tutoriels - CodeZoneSN",
  description:
    "Articles tech, architecture logicielle et astuces de développement.",
};

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    getBlogPosts(),
    getBlogCategories(),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-white mb-4">
        Le Blog CodeZoneSN
      </h1>
      <p className="text-slate-400 mb-8">
        Retrouvez nos derniers retours d expérience et tutoriels d ingénierie
        logicielle.
      </p>

      {/* Catégories */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <span
              key={cat.id}
              className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300"
            >
              {cat.name}
            </span>
          ))}
        </div>
      )}

      {/* Liste des articles */}
      {posts.length === 0 ? (
        <p className="text-slate-500">Aucun article publié pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 flex flex-col justify-between"
            >
              <div>
                {post.category && (
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    {post.category.name}
                  </span>
                )}
                <h2 className="text-xl font-bold text-white mt-2">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-emerald-400 transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt && (
                  <p className="text-sm text-slate-400 mt-2 line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {new Date(post.published_at).toLocaleDateString("fr-FR")}
                </span>
                <span>
                  {post.reading_time ? `${post.reading_time} min` : ""}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
```

---

## 5. Page Détail d Article (`src/app/blog/[slug]/page.tsx`)

```tsx
// src/app/blog/[slug]/page.tsx
import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/lib/bindora-cms";
import { renderArticleContent } from "@/lib/render-article";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article introuvable" };

  return {
    title: post.seo_title ?? `${post.title} - CodeZoneSN`,
    description: post.seo_description ?? post.excerpt,
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">
          {post.title}
        </h1>
        <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
          <span>
            {new Date(post.published_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
          {post.reading_time && (
            <span>• {post.reading_time} min de lecture</span>
          )}
          {post.author?.name && <span>• Par {post.author.name}</span>}
        </div>
      </header>

      {/* Contenu TipTap stylisé avec Tailwind Typography */}
      <div
        className="prose prose-invert max-w-none text-slate-300"
        dangerouslySetInnerHTML={{ __html: renderArticleContent(post.content) }}
      />
    </article>
  );
}
```

---

## 6. Lancement en Douceur (Mode Fallback)

Si vous voulez publier CodeZoneSN avant même d avoir déployé l API Bindora sur votre serveur de production :

- Le client `fetchFromBindora` intercepte automatiquement les erreurs réseau sans jamais planter votre build.
- Vous pouvez créer un dossier local `data/fallback-articles.json` : si l appel API renvoie `null`, `getBlogPosts()` bascule sur les articles locaux statiques.
- Le jour où l API Bindora est déployée, vous n avez qu à renseigner `NEXT_PUBLIC_BINDORA_API_URL` dans les variables de déploiement (Vercel ou VPS), et le site bascule instantanément sur votre CMS dynamique !
