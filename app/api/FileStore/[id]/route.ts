import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";

export async function DELETE(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;

    const res = await fetch(`${API_URL}/FileStore/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    return NextResponse.json(data, {
      status: res.status,
    });
  } catch (error) {
    console.error("Delete FileStore error:", error);

    return NextResponse.json({ error: "خطا در حذف فایل" }, { status: 500 });
  }
}
