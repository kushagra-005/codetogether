export async function api<T = any>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const r = await fetch("/api/v1" + path, {
    method,
    credentials: "same-origin",
    headers: method === "GET" ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({ error: "Server unavailable." }));
  if (!r.ok) throw Error(d.error || "Request failed.");
  return d;
}
export const err = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong.";
export type User = {
  id: string;
  name: string;
  email: string;
  prefs: {
    font?: number;
    theme?: string;
    wrap?: boolean;
    level?: string;
    goal?: string;
  };
};
export type FileEntry = { id: string; path: string; kind: string };
export type Project = {
  id: string;
  name: string;
  description: string;
  role: string;
  template: string;
  files: FileEntry[];
  members: { id: string; name: string; role: string }[];
  rooms: { id: string; name: string }[];
  tasks: { id: string; title: string; status: string }[];
};
export const b64 = (b: Uint8Array) => {
  let s = "";
  for (const n of b) s += String.fromCharCode(n);
  return btoa(s);
};
export const un64 = (s: string) =>
  Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
