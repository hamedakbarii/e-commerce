import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";

// ===== POST: آپلود فایل =====
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category");

    if (!file) {
      return NextResponse.json(
        { error: "فایل انتخاب نشده است" },
        { status: 400 }
      );
    }

    // ارسال به API خارجی
    const formDataToSend = new FormData();
    formDataToSend.append("file", file);
    formDataToSend.append("category", String(category));

    const response = await fetch(`${API_URL}/FileStore`, {
      method: "POST",
      body: formDataToSend,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || "خطا در آپلود فایل" },
        { status: response.status }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "خطا در آپلود فایل" }, { status: 500 });
  }
}

// ===== GET: دریافت لیست فایل‌ها =====
export async function GET() {
  try {
    const response = await fetch(`${API_URL}/FileStore`);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || "خطا در دریافت فایل‌ها" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Get files error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت فایل‌ها" },
      { status: 500 }
    );
  }
}
