export function getApiUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".bindora.test")) {
    return "http://api.bindora.test:8000/api/v1";
  }
  return "http://localhost:8000/api/v1";
}

export function getPublicSiteUrl(
  orgSlug?: string | null,
  path = "",
  theme?: "light" | "dark" | "system"
): string {
  const cleanPath = path.startsWith("/") || path === "" ? path : `/${path}`;

  let targetTheme = theme;
  if (!targetTheme && typeof document !== "undefined") {
    targetTheme = document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  let url: string;
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".bindora.test") && orgSlug) {
    url = `http://${orgSlug}.bindora.test:3001${cleanPath}`;
  } else {
    const baseUrl = (process.env.NEXT_PUBLIC_PUBLIC_URL ?? "http://localhost:3001").replace(/\/$/, "");
    if (!orgSlug) {
      url = `${baseUrl}${cleanPath}`;
    } else {
      const separator = cleanPath.includes("?") ? "&" : "?";
      url = `${baseUrl}${cleanPath}${separator}org=${encodeURIComponent(orgSlug)}`;
    }
  }

  if (targetTheme) {
    const sep = url.includes("?") ? "&" : "?";
    url = `${url}${sep}theme=${targetTheme}`;
  }

  return url;
}

function getAppUrl(): string {
  return getApiUrl().replace("/api/v1", "");
}

// classe d erreur dediee pour distinguer une erreur de validation
// d une erreur reseau ou serveur cote composant appelant
export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// recupere le cookie csrf avant toute mutation, requis par sanctum
// spa cookie authentication, appele une seule fois avant login/register
async function ensureCsrfCookie(): Promise<void> {
  try {
    await fetch(`${getAppUrl()}/sanctum/csrf-cookie`, {
      credentials: "include",
      signal: AbortSignal.timeout(3000),
    });
  } catch (err) {
    console.warn("CSRF cookie prefetch warning:", err);
  }
}

function getCsrfTokenFromCookie(): string {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  withCsrf = false
): Promise<T> {
  if (withCsrf) {
    await ensureCsrfCookie();
  }

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(withCsrf ? { "X-XSRF-TOKEN": getCsrfTokenFromCookie() } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // message humain par defaut si l api ne renvoie rien d exploitable
    // jamais de stack trace ni de detail technique affiche a l utilisateur
    throw new ApiError(
      data?.message ?? "Une erreur est survenue, merci de reessayer.",
      response.status,
      data?.errors
    );
  }

  return data as T;
}

export interface Organization {
  id: number;
  name: string;
  slug: string;
  sector: string | null;
  timezone: string;
  logo_path?: string | null;
  primary_color?: string | null;
  role?: string;
  created_at?: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  active_organization?: Organization | null;
  organizations?: Array<{ id: number; name: string; slug: string; role: string }>;
  storage_used_bytes?: number;
}

export const authApi = {
  register: (input: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    website?: string;
  }) =>
    apiRequest<{ message: string; data: AuthUser }>(
      "/auth/register",
      { method: "POST", body: JSON.stringify(input) },
      false
    ),

  login: (input: { email: string; password: string }) =>
    apiRequest<{ message: string; data: AuthUser }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),

  logout: () => apiRequest<{ message: string }>("/auth/logout", { method: "POST" }, true),

  me: () =>
    apiRequest<{ data?: AuthUser } & AuthUser>("/me").then((res) =>
      res.data ? res.data : res
    ),
};

export const accountApi = {
  updateProfile: (input: { name: string; email: string }) =>
    apiRequest<{ message: string; data: AuthUser }>(
      "/me",
      { method: "PATCH", body: JSON.stringify(input) },
      true
    ),

  updatePassword: (input: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) =>
    apiRequest<{ message: string }>(
      "/me/password",
      { method: "PUT", body: JSON.stringify(input) },
      true
    ),

  delete: (password: string) =>
    apiRequest<{ message: string }>(
      "/me",
      { method: "DELETE", body: JSON.stringify({ password }) },
      true
    ),
};

export const invitationsApi = {
  accept: (input: { token: string; password: string; password_confirmation: string }) =>
    apiRequest<{ message: string }>(
      "/memberships/accept-invitation",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),
};

export const organizationsApi = {
  create: (input: { name: string; slug: string; sector?: string; timezone?: string }) =>
    apiRequest<{ message: string; data: Organization }>(
      "/organizations",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),

  update: (
    input: Partial<{
      name: string;
      slug: string;
      sector: string | null;
      timezone: string;
      primary_color: string | null;
      logo_path: string | null;
    }>
  ) =>
    apiRequest<{ message: string; data: Organization }>(
      "/organizations",
      { method: "PATCH", body: JSON.stringify(input) },
      true
    ),

  destroy: () => apiRequest<{ message: string }>("/organizations", { method: "DELETE" }, true),

  switchTo: (organizationId: number) =>
    apiRequest<{ message: string }>(
      "/organizations/switch",
      { method: "POST", body: JSON.stringify({ organization_id: organizationId }) },
      true
    ),
};

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  contents_count?: number;
}

export interface TagItem {
  id: number;
  name: string;
  slug: string;
  contents_count?: number;
}

export const categoriesApi = {
  list: () => apiRequest<{ data: CategoryItem[] }>("/categories"),
  create: (input: { name: string; slug?: string }) =>
    apiRequest<{ message: string; data: CategoryItem }>(
      "/categories",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/categories/${id}`, { method: "DELETE" }, true),
};

export const tagsApi = {
  list: () => apiRequest<{ data: TagItem[] }>("/tags"),
  create: (input: { name: string; slug?: string }) =>
    apiRequest<{ message: string; data: TagItem }>(
      "/tags",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/tags/${id}`, { method: "DELETE" }, true),
};

export interface Content {
  id: number;
  type: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content?: unknown;
  status: string;
  language?: string;
  cover_image_path: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  reading_time?: number;
  published_at: string | null;
  scheduled_at: string | null;
  author: { id: number; name: string } | null;
  category: { id: number; name: string; slug: string } | null;
  tags?: Array<{ id: number; name: string; slug: string }>;
  updated_at: string;
}

export interface ContentListResponse {
  data: Content[];
  meta: { current_page: number; last_page: number; total: number };
}

export interface PrivacyRequestItem {
  id: number;
  requester_email: string;
  type: string;
  status: string;
  created_at: string;
}

export const privacyRequestsApi = {
  list: () => apiRequest<{ data: PrivacyRequestItem[] }>("/privacy-requests"),

  updateStatus: (id: number, status: string) =>
    apiRequest<{ message: string; data: PrivacyRequestItem }>(
      `/privacy-requests/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      true
    ),
};

export interface Membership {
  id: number;
  role: string;
  is_pending: boolean;
  invited_at: string | null;
  accepted_at: string | null;
  user: { id: number; name: string; email: string } | null;
}

export const membershipsApi = {
  list: () => apiRequest<{ data: Membership[] }>("/memberships"),

  invite: (input: { email: string; role: string }) =>
    apiRequest<{ message: string; data: Membership }>(
      "/memberships/invite",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),

  updateRole: (id: number, role: string) =>
    apiRequest<{ message: string; data: Membership }>(
      `/memberships/${id}/role`,
      { method: "PATCH", body: JSON.stringify({ role }) },
      true
    ),

  remove: (id: number) =>
    apiRequest<{ message: string }>(`/memberships/${id}`, { method: "DELETE" }, true),
};

export interface WorkflowAction {
  id: number;
  from_status: string | null;
  to_status: string;
  comment: string | null;
  user: { id: number; name: string } | null;
  created_at: string;
}

export interface MediaAsset {
  id: number;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
  visibility: string;
  url: string;
  uploader: { id: number; name: string } | null;
  created_at: string;
}

async function ensureCsrfCookiePublic(): Promise<void> {
  await fetch(`${getAppUrl()}/sanctum/csrf-cookie`, { credentials: "include" });
}

export const mediaApi = {
  list: (params?: { search?: string; mime_type?: string }) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v))
    ).toString();

    return apiRequest<{ data: MediaAsset[] }>(`/media${query ? `?${query}` : ""}`);
  },

  delete: (id: number) => apiRequest<{ message: string }>(`/media/${id}`, { method: "DELETE" }, true),

  // xmlhttprequest plutot que fetch : seule api navigateur qui expose
  // une vraie progression d upload (fetch ne le permet pas nativement),
  // exigence explicite de la specification d ecran (barre de progression)
  upload: (
    input: { file: File; altText?: string; visibility?: "private" | "public" },
    onProgress: (percent: number) => void
  ): Promise<MediaAsset> => {
    return new Promise((resolve, reject) => {
      ensureCsrfCookiePublic().then(() => {
        const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
        const token = match ? decodeURIComponent(match[1]) : "";

        const formData = new FormData();
        formData.append("file", input.file);
        if (input.altText) formData.append("alt_text", input.altText);
        if (input.visibility) formData.append("visibility", input.visibility);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${getApiUrl()}/media`);
        xhr.withCredentials = true;
        xhr.setRequestHeader("X-XSRF-TOKEN", token);
        xhr.setRequestHeader("Accept", "application/json");

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
        };

        xhr.onload = () => {
          try {
            const body = JSON.parse(xhr.responseText);

            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(body.data as MediaAsset);
            } else {
              reject(new ApiError(body?.message ?? "Echec de l envoi.", xhr.status, body?.errors));
            }
          } catch {
            reject(new ApiError("Reponse inattendue du serveur.", xhr.status));
          }
        };

        xhr.onerror = () => reject(new ApiError("Erreur reseau pendant l envoi.", 0));

        xhr.send(formData);
      });
    });
  },
};

export const contentsApi = {
  list: (params?: { status?: string; search?: string; type?: string }) => {
    const query = new URLSearchParams(
      Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v))
    ).toString();

    return apiRequest<ContentListResponse>(`/contents${query ? `?${query}` : ""}`);
  },

  get: (id: number) => apiRequest<{ data: Content }>(`/contents/${id}`),

  create: (input: {
    type: string;
    title: string;
    slug: string;
    excerpt?: string;
    content?: unknown;
    category_id?: number | null;
    tags?: number[];
    cover_image_path?: string | null;
    seo_title?: string | null;
    seo_description?: string | null;
    scheduled_at?: string | null;
  }) =>
    apiRequest<{ message: string; data: Content }>(
      "/contents",
      { method: "POST", body: JSON.stringify(input) },
      true
    ),

  update: (
    id: number,
    input: Partial<{
      type: string;
      title: string;
      slug: string;
      excerpt: string | null;
      content: unknown;
      category_id: number | null;
      tags: number[];
      cover_image_path: string | null;
      seo_title: string | null;
      seo_description: string | null;
      scheduled_at: string | null;
    }>
  ) =>
    apiRequest<{ message: string; data: Content }>(
      `/contents/${id}`,
      { method: "PATCH", body: JSON.stringify(input) },
      true
    ),

  delete: (id: number) =>
    apiRequest<{ message: string }>(`/contents/${id}`, { method: "DELETE" }, true),

  transition: (id: number, to: string, comment?: string) =>
    apiRequest<{ message: string; data: Content }>(
      `/contents/${id}/transition`,
      { method: "POST", body: JSON.stringify({ to, comment }) },
      true
    ),

  workflowHistory: (id: number) =>
    apiRequest<{ data: WorkflowAction[] }>(`/contents/${id}/workflow-history`),
};
