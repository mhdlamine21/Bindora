import { headers } from "next/headers";

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

// transmet le host de la requete entrante vers l api, c est ce host qui
// permet a subdomaintenantresolver de determiner l organisation active
// cote serveur, jamais cote client, exigence de l architecture multi-tenant
async function publicFetch<T>(path: string): Promise<T | null> {
  const incomingHeaders = await headers();
  const host = incomingHeaders.get("host") ?? "";

  const response = await fetch(`${API_URL}/public${path}`, {
    headers: {
      Host: host,
      "X-Forwarded-Host": host,
      "X-Original-Host": host,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  return response.json() as Promise<T>;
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
  published_at: string;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
}

export interface PublicContentListResponse {
  data: PublicContent[];
  meta: { current_page: number; last_page: number; total: number };
}

export const publicApi = {
  listContents: (params?: { type?: string; category?: string; search?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return publicFetch<PublicContentListResponse>(`/contents${query ? `?${query}` : ""}`);
  },

  getContent: (slug: string) => publicFetch<{ data: PublicContent }>(`/contents/${slug}`),

  listCategories: () =>
    publicFetch<{ data: { id: number; name: string; slug: string }[] }>("/categories"),
};
