const BASE = "/api";

export function getToken() { return localStorage.getItem("aco_token") || ""; }
export function setToken(t: string) { localStorage.setItem("aco_token", t); }
export function clearToken() { localStorage.removeItem("aco_token"); }

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(opts.headers as any) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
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
