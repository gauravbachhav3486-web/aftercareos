const BASE = "/api";

export function getToken() { return localStorage.getItem("aco_token") || ""; }
export function setToken(t: string) { localStorage.setItem("aco_token", t); }
export function clearToken() { localStorage.removeItem("aco_token"); }

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const isForm = opts.body instanceof FormData;
  const headers: Record<string, string> = { ...(isForm ? {} : { "Content-Type": "application/json" }), ...(opts.headers as any) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let msg = data.error || data.detail || `Request failed (${res.status})`;
    if (!data.error && !data.detail && typeof data === "object") {
      const first = Object.entries(data)[0];
      if (first) msg = `${first[0]}: ${Array.isArray(first[1]) ? first[1].join(" ") : first[1]}`;
    }
    throw new Error(msg);
  }
  return data as T;
}

export async function downloadCsv(path: string, filename: string) {
  const res = await fetch(`${BASE}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new Error("Export failed");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export async function login(email: string, password: string) {
  const data = await api<{ access: string }>("/auth/login/", { method: "POST", body: JSON.stringify({ username: email, password }) });
  setToken(data.access);
  return data;
}

export async function registerOrg(payload: any) {
  const data = await api<{ access: string }>("/auth/register-org/", { method: "POST", body: JSON.stringify(payload) });
  setToken(data.access);
  return data;
}
