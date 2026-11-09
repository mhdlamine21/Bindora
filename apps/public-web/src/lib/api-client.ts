import { headers } from "next/headers";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

// transmet le host de la requete entrante vers l api, c est ce host qui
// permet a subdomaintenantresolver de determiner l organisation active
// cote serveur, jamais cote client, exigence de l architecture multi-tenant
async function publicFetch<T>(path: string, orgSlug?: string): Promise<T | null> {
  const incomingHeaders = await headers();
  const host = incomingHeaders.get("host") ?? "";
  const effectiveOrg = orgSlug ?? process.env.NEXT_PUBLIC_DEFAULT_ORG_SLUG ?? "";

  try {
    const response = await fetch(`${API_URL}/public${path}`, {
      headers: {
        Host: host,
        "X-Forwarded-Host": host,
        "X-Original-Host": host,
        ...(effectiveOrg ? { "X-Organization-Slug": effectiveOrg } : {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return response.json() as Promise<T>;
  } catch {
    return null;
  }
}

export interface PublicOrganization {
  id: number;
  name: string;
  slug: string;
  sector: string | null;
  timezone: string;
  logo_path?: string | null;
  primary_color?: string | null;
}

export interface PublicContent {
  id: number;
  type: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: unknown;
  cover_image_path: string | null;
  seo_title: string | null;
  seo_description: string | null;
  reading_time?: number;
  published_at: string;
  author?: { id: number; name: string } | null;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
}

export interface PublicContentListResponse {
  data: PublicContent[];
  meta: { current_page: number; last_page: number; total: number };
}

export const publicApi = {
  getOrganization: (org?: string) =>
    publicFetch<{ data: PublicOrganization }>("/organization", org),

  listContents: (params?: {
    type?: string;
    category?: string;
    tag?: string;
    search?: string;
    page?: string;
    org?: string;
  }) => {
    const { org, ...rest } = params ?? {};
    const filtered = Object.fromEntries(
      Object.entries(rest).filter(([, v]) => Boolean(v))
    ) as Record<string, string>;
    const query = new URLSearchParams(filtered).toString();
    return publicFetch<PublicContentListResponse>(`/contents${query ? `?${query}` : ""}`, org);
  },

  getContent: (slug: string, org?: string) =>
    publicFetch<{ data: PublicContent }>(`/contents/${encodeURIComponent(slug)}`, org),

  listCategories: (org?: string) =>
    publicFetch<{ data: { id: number; name: string; slug: string }[] }>("/categories", org),

  listTags: (org?: string) =>
    publicFetch<{ data: { id: number; name: string; slug: string }[] }>("/tags", org),
};
