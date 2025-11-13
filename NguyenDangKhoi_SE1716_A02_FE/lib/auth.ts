// Authentication utility functions and types
import type { User, LoginResponse } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

function parseJwtPayload(token: string): any | null {
  try {
    const payload = token.split(".")[1];
    // base64url -> base64
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(b64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const msg = body?.message || "Login failed";
    throw new Error(msg);
  }

  // Support API shape: { message, statusCode, data: { token, ... } }
  const token: string | undefined =
    body?.data?.token ?? body?.token ?? body?.accessToken;

  if (!token) {
    throw new Error("Login succeeded but no token was returned by the server");
  }

  // Try to extract user info from body.data.user or decode JWT payload
  let user: User | null | undefined = body?.data?.user ?? body?.user;

  if (!user) {
    const payload = parseJwtPayload(token);
    if (payload) {
      const id = payload.sub || payload.id || "";
      const emailFromToken =
        payload.email || payload.upn || payload.preferred_username || "";
      const name = payload.name || "";
      // role claim can be in custom namespace or standard claim; try common keys
      const roleClaim =
        payload.role ||
        payload.roles ||
        payload[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] ||
        payload["role"];

      // Map role claim to our User.role type if possible, otherwise default to 'Staff'
      const role: User["role"] =
        roleClaim === "Admin" || roleClaim === "0" || roleClaim === 0
          ? "Admin"
          : roleClaim === "Staff" || roleClaim === "1" || roleClaim === 1
          ? "Staff"
          : "Lecturer";

      user = {
        id: String(id),
        email: String(emailFromToken),
        name: String(name),
        role,
      };
    }
  }

  return {
    token,
    user: user ?? null,
  };
}

export async function getAuthHeader(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export function getTokenFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

export function setTokenToStorage(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("auth_token", token);
}

export function getUserFromStorage(): User | null {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("auth_user");
  return user ? JSON.parse(user) : null;
}

export function setUserToStorage(user: User) {
  if (typeof window === "undefined") return;
  localStorage.setItem("auth_user", JSON.stringify(user));
}

export function clearStorage() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
}
