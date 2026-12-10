import type { Content } from "../types";

async function req<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? res.statusText);
  return res.json() as Promise<T>;
}
const body = (data: unknown) => JSON.stringify(data);

export const api = {
  content: () => req<Content>("/api/content"),
  me: () => req<{ admin: boolean }>("/api/login"),
  login: (password: string) => req("/api/login", { method: "POST", body: body({ password }) }),
  logout: () => req("/api/login", { method: "DELETE" }),

  list: <T>(col: string) => req<T[]>(`/api/admin/${col}`),
  create: <T>(col: string, doc: Omit<T, "_id">) => req<T>(`/api/admin/${col}`, { method: "POST", body: body(doc) }),
  update: (col: string, id: string, patch: object) => req(`/api/admin/${col}/${id}`, { method: "PUT", body: body(patch) }),
  remove: (col: string, id: string) => req(`/api/admin/${col}/${id}`, { method: "DELETE" }),
  reorder: (col: string, ids: string[]) => req(`/api/admin/${col}/reorder`, { method: "POST", body: body({ ids }) }),
  saveSettings: (s: object) => req("/api/admin/settings", { method: "PUT", body: body(s) }),
  sendReview: (r: object) => req("/api/review", { method: "POST", body: body(r) }),
  sendContact: (c: { name: string; contact: string; message: string; website?: string }) =>
    req("/api/contact", { method: "POST", body: body(c) }),

  /** Signed upload straight from the browser to Cloudinary (supports PDFs, docs, images). */
  async uploadFile(file: File): Promise<{ publicId: string; url: string; resourceType: string }> {
    const s = await req<{ signature: string; timestamp: number; apiKey: string; cloudName: string; folder: string }>(
      "/api/sign-upload", { method: "POST" },
    );
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", s.apiKey);
    fd.append("timestamp", String(s.timestamp));
    fd.append("signature", s.signature);
    fd.append("folder", s.folder);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/auto/upload`, { method: "POST", body: fd });
    if (!res.ok) throw new Error("Cloudinary upload failed");
    const data = await res.json();
    return {
      publicId: data.public_id as string,
      url: data.secure_url as string,
      resourceType: (data.resource_type as string) || "image",
    };
  },

  /** Signed image upload straight from the browser to Cloudinary. Returns the public_id to store. */
  async uploadImage(file: File): Promise<string> {
    const { publicId } = await api.uploadFile(file);
    return publicId;
  },
};
