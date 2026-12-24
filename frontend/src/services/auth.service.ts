import { apiRequest } from "./api";
import { User } from "@/types";

export const authService = {
  async getSession(): Promise<{ user?: User } | null> {
    const res = await fetch("/api/auth/session", {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.user ? data : null;
  },

  async register(input: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<User> {
    return apiRequest<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async login(email: string, password: string): Promise<void> {
    const csrfRes = await fetch("/api/auth/csrf", { credentials: "include" });
    const { csrfToken } = await csrfRes.json();

    const body = new URLSearchParams({
      csrfToken,
      email,
      password,
      json: "true",
    });

    const res = await fetch("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Invalid email or password");
    }

    const session = await this.getSession();
    if (!session?.user) {
      throw new Error("Invalid email or password");
    }
  },

  async logout(): Promise<void> {
    const csrfRes = await fetch("/api/auth/csrf", { credentials: "include" });
    const { csrfToken } = await csrfRes.json();

    const body = new URLSearchParams({ csrfToken, json: "true" });
    await fetch("/api/auth/signout", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      credentials: "include",
    });
  },

  listUsers(role?: string) {
    const qs = role ? `?role=${encodeURIComponent(role)}` : "";
    return apiRequest<User[]>(`/users${qs}`);
  },
};
