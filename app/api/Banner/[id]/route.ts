import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";

// ===== DELETE: حذف فایل =====
export async function DELETE(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;

    const response = await fetch(`${API_URL}/FileStore/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);

      return NextResponse.json(
        {
          error: data?.message || "خطا در حذف فایل",
        },
        {
          status: response.status,
        }
      );
    }

    return NextResponse.json(
      {
        message: "فایل با موفقیت حذف شد",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Delete error:", error);

    return NextResponse.json(
      {
        error: "خطا در حذف فایل",
      },
      {
        status: 500,
      }
    );
  }
}
