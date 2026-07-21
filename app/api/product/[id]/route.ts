import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "شناسه محصول معتبر نیست" }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_URL}/Product/${id}`, {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "محصول پیدا نشد", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات محصول" },
      { status: 500 },
    );
  }
}
