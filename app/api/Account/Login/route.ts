import { NextResponse } from "next/server";
import { loginSchema } from "@/app/login/schema";
import type { AuthUser } from "@/app/login/types";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";
const AUTH_COOKIE = "auth_token";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null;
}

function findToken(value: unknown): string | null {
  if (typeof value === "string") {
    const token = value.replace(/^Bearer\s+/i, "").trim();
    return token.split(".").length === 3 ? token : null;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const token = findToken(item);
      if (token) return token;
    }
    return null;
  }
  if (!isRecord(value)) return null;

  for (const key of [
    "accessToken",
    "access_token",
    "token",
    "jwtToken",
    "jwt",
    "bearerToken",
  ]) {
    const candidate = value[key];
    const token =
      typeof candidate === "string"
        ? candidate.replace(/^Bearer\s+/i, "").trim()
        : findToken(candidate);
    if (token) return token;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key.toLowerCase().includes("refresh")) continue;
    const token = findToken(child);
    if (token) return token;
  }

  return null;
}

function findTokenInHeaders(response: Response) {
  for (const header of ["authorization", "x-access-token", "x-auth-token"]) {
    const value = response.headers.get(header);
    if (value) {
      const token = value.replace(/^Bearer\s+/i, "").trim();
      if (token) return token;
    }
  }

  const setCookie = response.headers.get("set-cookie");
  const cookieToken = setCookie?.match(
    /(?:access[_-]?token|auth[_-]?token|token)=([^;]+)/i
  )?.[1];

  return cookieToken ? decodeURIComponent(cookieToken) : null;
}

function decodeJwtPayload(token: string): JsonRecord {
  try {
    const payload = token.split(".")[1];
    if (!payload) return {};

    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as JsonRecord;
  } catch {
    return {};
  }
}

function readString(claims: JsonRecord, keys: string[]) {
  for (const key of keys) {
    if (typeof claims[key] === "string" && claims[key]) {
      return claims[key] as string;
    }
  }

  return "";
}

function getUser(token: string, userName: string): AuthUser {
  const claims = decodeJwtPayload(token);
  const rawRole = readString(claims, [
    "role",
    "Role",
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
  ]).toLowerCase();

  return {
    id:
      readString(claims, [
        "sub",
        "nameid",
        "userId",
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
      ]) || userName,
    email: readString(claims, ["email", "Email"]),
    name:
      readString(claims, [
        "name",
        "unique_name",
        "userName",
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name",
      ]) || userName,
    role: rawRole.includes("admin") ? "admin" : "customer",
  };
}

function getErrorMessage(data: unknown) {
  if (!isRecord(data)) return "نام کاربری یا رمز عبور صحیح نیست";
  if (Array.isArray(data.errors) && typeof data.errors[0] === "string") {
    return data.errors[0];
  }
  if (typeof data.message === "string" && data.message) return data.message;

  return "نام کاربری یا رمز عبور صحیح نیست";
}

export async function POST(request: Request) {
  try {
    const validation = loginSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message ?? "اطلاعات ورود معتبر نیست",
        },
        { status: 400 }
      );
    }

    const response = await fetch(`${API_URL}/Account/Login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validation.data),
      cache: "no-store",
    });
    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: getErrorMessage(data) },
        { status: response.status }
      );
    }

    if (
      !isRecord(data) ||
      !isRecord(data.data) ||
      !isRecord(data.data.info) ||
      !Array.isArray(data.data.info.roles)
    ) {
      return NextResponse.json(
        { error: "پاسخ نامعتبر از سرور" },
        { status: 502 }
      );
    }

    const token = findToken(data) ?? findTokenInHeaders(response);
    if (!token) {
      return NextResponse.json(
        { error: "توکن ورود در پاسخ سرور موجود نیست" },
        { status: 502 }
      );
    }

    const role = data.data.info.roles.some(
      (role) => String(role).toLowerCase() === "admin"
    )
      ? "admin"
      : "customer";

    const user: AuthUser = {
      id: String(data.data.info.id),
      name: validation.data.userName,
      email: "",
      role,
    };

    const result = NextResponse.json({ user });

    result.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    result.cookies.set("auth_role", role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return result;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "ارتباط با سرویس ورود برقرار نشد" },
      { status: 500 }
    );
  }
}
