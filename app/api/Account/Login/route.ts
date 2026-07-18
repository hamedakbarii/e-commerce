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
  if (typeof value === "string" && value.split(".").length === 3) return value;
  if (!isRecord(value)) return null;

  for (const key of ["token", "accessToken", "access_token", "jwt"]) {
    if (typeof value[key] === "string" && value[key]) return value[key];
  }

  return findToken(value.data) ?? findToken(value.result);
}

function decodeJwtPayload(token: string): JsonRecord {
  try {
    const payload = token.split(".")[1];
    if (!payload) return {};

    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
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
          error: validation.error.issues[0]?.message ?? "اطلاعات ورود معتبر نیست",
        },
        { status: 400 },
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
        { status: response.status },
      );
    }

    const token = findToken(data);
    if (!token) {
      return NextResponse.json(
        { error: "توکن ورود در پاسخ سرور موجود نیست" },
        { status: 502 },
      );
    }

    const user = getUser(token, validation.data.userName);
    const result = NextResponse.json({ user });

    result.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    result.cookies.set("auth_role", user.role, {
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
      { status: 500 },
    );
  }
}
