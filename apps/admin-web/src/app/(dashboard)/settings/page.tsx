"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  User,
  Lock,
  Tags,
  Code2,
  Copy,
  Check,
  Trash2,
  Plus,
  AlertTriangle,
} from "lucide-react";
import {
  accountApi,
  organizationsApi,
  membershipsApi,
  categoriesApi,
  tagsApi,
  getApiUrl,
  type CategoryItem,
  type TagItem,
  ApiError,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { FormField } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [canManageTaxonomies, setCanManageTaxonomies] = useState(false);

  useEffect(() => {
    membershipsApi.list().then((result) => {
      const mine = result.data.find((m) => m.user?.id === user?.id);
      setIsAdmin(mine?.role === "organization_admin");
      setCanManageTaxonomies(
        mine?.role === "organization_admin" ||
          mine?.role === "editor" ||
          mine?.role === "author"
      );
    });
  }, [user?.id]);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Paramètres du CMS & API Headless
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Configurez votre organisation, vos taxonomies éditoriales, votre profil et vos intégrations Headless (site web, blog, PME, application mobile).
        </p>
      </div>

      <div className="space-y-6">
        {isAdmin && (
          <OrganizationSettingsCard
            key={`org-${user?.active_organization?.id ?? 0}-${user?.active_organization?.slug ?? ""}`}
            onUpdated={refresh}
          />
        )}
        {canManageTaxonomies && <TaxonomiesCard />}
        <HeadlessApiCard orgSlug={user?.active_organization?.slug ?? "mon-organisation"} />
        <ProfileSettingsCard
          key={`profile-${user?.id ?? 0}-${user?.email ?? ""}`}
          onUpdated={refresh}
        />
        <PasswordSettingsCard />

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertTriangle size={16} />
            <h2 className="text-sm font-bold uppercase tracking-wider">Zone de danger</h2>
          </div>
          {isAdmin && <DeleteOrganizationCard />}
          <DeleteAccountCard onDeleted={() => router.push("/login")} onRefresh={refresh} />
        </div>
      </div>
    </div>
  );
}

function OrganizationSettingsCard({ onUpdated }: { onUpdated: () => Promise<void> }) {
  const { user } = useAuth();
  const org = user?.active_organization;

  const [name, setName] = useState(org?.name ?? "");
  const [slug, setSlug] = useState(org?.slug ?? "");
  const [sector, setSector] = useState(org?.sector ?? "");
  const [timezone, setTimezone] = useState(org?.timezone ?? "Africa/Dakar");
  const [primaryColor, setPrimaryColor] = useState(org?.primary_color ?? "#4f46e5");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);

    try {
      const res = await organizationsApi.update({
        name,
        slug,
        sector: sector || null,
        timezone,
        primary_color: primaryColor || null,
      });
      setFeedback(res.message);
      await onUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erreur lors de la mise a jour.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <Building2 size={16} className="text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Identité de l organisation
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="org-name" label="Nom de l organisation">
            <input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="org-slug" label="Slug (identifiant sous-domaine / API)">
            <input
              id="org-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              required
              className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="org-sector" label="Secteur d activité">
            <input
              id="org-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="Ex : Tech & Ingénierie, Éducation, Média..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="org-timezone" label="Fuseau horaire">
            <select
              id="org-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="Africa/Dakar">Africa/Dakar (GMT+0)</option>
              <option value="Europe/Paris">Europe/Paris (CET/CEST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </FormField>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="org-color" className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Couleur principale du portail public :
          </label>
          <input
            id="org-color"
            type="color"
            value={primaryColor}
            onChange={(e) => setPrimaryColor(e.target.value)}
            className="h-8 w-14 rounded border border-slate-300 cursor-pointer"
          />
          <span className="font-mono text-xs text-slate-500">{primaryColor}</span>
        </div>

        {feedback && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{feedback}</p>}
        {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <Button type="submit" disabled={saving} className="text-xs">
          {saving ? "Enregistrement..." : "Enregistrer l organisation"}
        </Button>
      </form>
    </section>
  );
}

function TaxonomiesCard() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [tags, setTags] = useState<TagItem[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [newTag, setNewTag] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoriesApi.list().then((r) => setCategories(r.data)).catch(() => {});
    tagsApi.list().then((r) => setTags(r.data)).catch(() => {});
  }, []);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setError(null);
    try {
      const res = await categoriesApi.create({ name: newCategory.trim() });
      setCategories((prev) => [...prev, res.data]);
      setNewCategory("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erreur lors de l ajout.");
    }
  }

  async function handleDeleteCategory(id: number) {
    try {
      await categoriesApi.delete(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de supprimer.");
    }
  }

  async function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    if (!newTag.trim()) return;
    setError(null);
    try {
      const res = await tagsApi.create({ name: newTag.trim() });
      setTags((prev) => [...prev, res.data]);
      setNewTag("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erreur lors de l ajout.");
    }
  }

  async function handleDeleteTag(id: number) {
    try {
      await tagsApi.delete(id);
      setTags((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de supprimer.");
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Tags size={16} className="text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Catégories & Tags du Blog
        </h2>
      </div>

      {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Catégories */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Catégories ({categories.length})
          </h3>
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Nouvelle catégorie..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Plus size={12} />
              <span>Ajouter</span>
            </button>
          </form>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 max-h-48 overflow-y-auto">
            {categories.length === 0 ? (
              <li className="p-3 text-xs text-slate-400">Aucune catégorie définie.</li>
            ) : (
              categories.map((cat) => (
                <li key={cat.id} className="flex items-center justify-between px-3 py-2 text-xs">
                  <div>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{cat.name}</span>
                    <span className="ml-2 font-mono text-[10px] text-slate-400">/{cat.slug}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    aria-label={`Supprimer la categorie ${cat.name}`}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Tags */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Tags ({tags.length})
          </h3>
          <form onSubmit={handleAddTag} className="flex gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Nouveau tag..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Plus size={12} />
              <span>Ajouter</span>
            </button>
          </form>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 max-h-48 overflow-y-auto">
            {tags.length === 0 ? (
              <li className="p-3 text-xs text-slate-400">Aucun tag défini.</li>
            ) : (
              tags.map((tag) => (
                <li key={tag.id} className="flex items-center justify-between px-3 py-2 text-xs">
                  <div>
                    <span className="font-medium text-slate-800 dark:text-slate-200">#{tag.name}</span>
                    <span className="ml-2 font-mono text-[10px] text-slate-400">{tag.slug}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTag(tag.id)}
                    aria-label={`Supprimer le tag ${tag.name}`}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

function HeadlessApiCard({ orgSlug }: { orgSlug: string }) {
  const [copied, setCopied] = useState(false);
  const apiBase = getApiUrl();

  const codeSnippet = `// lib/bindora-cms.ts - Client API Headless CMS pour votre frontend
const BINDORA_API_URL = process.env.NEXT_PUBLIC_BINDORA_API_URL ?? "${apiBase}";
const BINDORA_ORG_SLUG = process.env.NEXT_PUBLIC_BINDORA_ORG_SLUG ?? "${orgSlug}";

export async function fetchBlogPosts(params?: { category?: string; tag?: string; search?: string }) {
  const query = new URLSearchParams(params as Record<string, string>).toString();
  const res = await fetch(\`\${BINDORA_API_URL}/public/contents\${query ? \`?\${query}\` : ""}\`, {
    headers: {
      Accept: "application/json",
      "X-Organization-Slug": BINDORA_ORG_SLUG,
    },
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error("Impossible de charger les articles Bindora");
  return res.json();
}

export async function fetchBlogPostBySlug(slug: string) {
  const res = await fetch(\`\${BINDORA_API_URL}/public/contents/\${encodeURIComponent(slug)}\`, {
    headers: {
      Accept: "application/json",
      "X-Organization-Slug": BINDORA_ORG_SLUG,
    },
    next: { revalidate: 60 },
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  }

  return (
    <section className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 p-5 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Code2 size={16} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Connecteur Headless CMS (Intégration API / Frontend externe)
          </h2>
        </div>
        <span className="rounded-full bg-indigo-50 dark:bg-indigo-950 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
          REST JSON v1
        </span>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        Utilisez l en-tête HTTP <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">X-Organization-Slug: {orgSlug}</code> ou le paramètre <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">?org={orgSlug}</code> pour consommer vos articles publiés depuis n importe quel frontend externe (blog personnel, site vitrine PME, application mobile) sans configuration DNS sous-domaine.
      </p>

      <div className="grid gap-2 sm:grid-cols-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800">
        <div>
          <span className="text-emerald-600 font-bold">GET</span> /api/v1/public/contents
        </div>
        <div>
          <span className="text-emerald-600 font-bold">GET</span> /api/v1/public/contents/&#123;slug&#125;
        </div>
        <div>
          <span className="text-emerald-600 font-bold">GET</span> /api/v1/public/categories
        </div>
        <div>
          <span className="text-emerald-600 font-bold">GET</span> /api/v1/public/tags
        </div>
      </div>

      <div className="relative">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-2xs font-semibold text-slate-500">
            Snippet Next.js / TypeScript prêt à intégrer dans votre projet :
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-2xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
            <span>{copied ? "Copié dans le presse-papiers !" : "Copier le SDK"}</span>
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-[11px] leading-relaxed text-slate-100 font-mono">
          {codeSnippet}
        </pre>
      </div>
    </section>
  );
}

function ProfileSettingsCard({ onUpdated }: { onUpdated: () => Promise<void> }) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await accountApi.updateProfile({ name, email });
      setFeedback(res.message);
      await onUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erreur lors de la mise a jour.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <User size={16} className="text-slate-600 dark:text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Mon profil éditeur</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="profile-name" label="Nom complet (affiché comme auteur)">
            <input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="profile-email" label="Adresse e-mail">
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>
        </div>

        {feedback && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{feedback}</p>}
        {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <Button type="submit" disabled={saving} className="text-xs">
          {saving ? "Enregistrement..." : "Mettre à jour mon profil"}
        </Button>
      </form>
    </section>
  );
}

function PasswordSettingsCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await accountApi.updatePassword({
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      });
      setFeedback(res.message);
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erreur lors du changement de mot de passe.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
        <Lock size={16} className="text-slate-600 dark:text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Sécurité & Mot de passe</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField id="current-password" label="Mot de passe actuel">
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="new-password" label="Nouveau mot de passe (min 10 car.)">
            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>

          <FormField id="new-password-confirm" label="Confirmer le nouveau mot de passe">
            <input
              id="new-password-confirm"
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </FormField>
        </div>

        {feedback && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{feedback}</p>}
        {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <Button type="submit" disabled={saving || !currentPassword || !password} className="text-xs">
          {saving ? "Mise à jour..." : "Changer le mot de passe"}
        </Button>
      </form>
    </section>
  );
}

function DeleteOrganizationCard() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    setError(null);

    try {
      const result = await organizationsApi.destroy();
      setSuccess(result.message);
      setConfirming(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-rose-200 dark:border-rose-950/60 bg-white dark:bg-slate-900 p-5 shadow-2xs">
      <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Supprimer l organisation</h2>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
        L organisation entre dans une periode de grace de 30 jours avant toute suppression
        definitive. Les membres perdent l acces immediatement.
      </p>

      {success && <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-400">{success}</p>}
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {!success && (
        <div className="mt-4">
          {!confirming ? (
            <Button variant="secondary" onClick={() => setConfirming(true)}>
              Supprimer l organisation
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <p className="text-sm text-slate-700 dark:text-slate-300">Confirmer la suppression ?</p>
              <Button onClick={handleDelete} disabled={loading} className="bg-rose-700 hover:bg-rose-800 text-white">
                {loading ? "Suppression..." : "Oui, supprimer"}
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Annuler
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function DeleteAccountCard({
  onDeleted,
  onRefresh,
}: {
  onDeleted: () => void;
  onRefresh: () => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await accountApi.delete(password);
      await onRefresh();
      onDeleted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-red-200 dark:border-red-950/60 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <h2 className="text-sm font-medium text-red-700 dark:text-red-400">Supprimer mon compte</h2>
      <p className="mt-1.5 text-sm text-text-muted dark:text-slate-400">
        Votre compte sera anonymise, pas supprime physiquement : l historique editorial
        que vous avez laisse reste preserve.
      </p>

      <form onSubmit={handleDelete} className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px]">
          <FormField id="confirm-password" label="Confirmez avec votre mot de passe" error={error ?? undefined}>
            <input
              id="confirm-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-md border border-border dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:border-indigo focus:outline-none"
            />
          </FormField>
        </div>

        <Button
          type="submit"
          disabled={loading || !password}
          className="bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 text-white"
        >
          {loading ? "Suppression..." : "Supprimer mon compte"}
        </Button>
      </form>
    </section>
  );
}
