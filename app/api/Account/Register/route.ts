import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

type RegisterPayload = {
  firstName?: string;
  lastName?: string;
  mobile?: string;
  password?: string;
};

function getErrorMessage(data: unknown) {
  if (!data || typeof data !== "object") return "ثبت نام ناموفق بود";

  const body = data as {
    message?: string;
    error?: string;
    errors?: unknown;
  };

  if (Array.isArray(body.errors) && typeof body.errors[0] === "string") {
    return body.errors[0];
  }

  return body.message || body.error || "ثبت نام ناموفق بود";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegisterPayload;

    if (!body.mobile?.trim() || !body.password) {
      return NextResponse.json(
        { error: "شماره موبایل و رمز عبور الزامی است" },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_URL}/Account/Register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: body.firstName?.trim() || "",
        lastName: body.lastName?.trim() || "",
        mobile: body.mobile.trim(),
        password: body.password,
      }),
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: getErrorMessage(data) },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "ارتباط با سرویس ثبت نام برقرار نشد" },
      { status: 500 },
    );
  }
}
