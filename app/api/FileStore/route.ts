import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL || "http://apiashop.runasp.net/api";

export async function GET() {
  try {
    const res = await fetch(`${API_URL}/FileStore`);
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    // تاپ بار فقط یک بنر دارد؛ از سمت سرور هم جلوگیری میکنیم.
    if (Number(formData.get("category")) === 1) {
      const listRes = await fetch(`${API_URL}/FileStore`, {
        cache: "no-store",
      });
      const listData = (await listRes.json().catch(() => null)) as {
        data?: { list?: Array<{ fileStoreCategory?: number }> };
      } | null;
      const list = listData?.data?.list;

      if (
        Array.isArray(list) &&
        list.some((item) => Number(item.fileStoreCategory) === 1)
      ) {
        return NextResponse.json(
          { message: "فقط یک بنر تاپ بار مجاز است" },
          { status: 400 },
        );
      }
    }

    const res = await fetch(`${API_URL}/FileStore`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => null);
    return NextResponse.json(data ?? { message: "خطا در آپلود فایل" }, {
      status: res.status,
    });
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
