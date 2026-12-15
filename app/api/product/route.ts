import { NextResponse } from "next/server";
import { formSchema } from "@/app/admin/products/schema";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/product`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "خطا در دریافت محصولات" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const validation = formSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        { error: "اطلاعات محصول معتبر نیست", issues: validation.error.issues },
        { status: 400 },
      );
    }

    const { image, imageFileId, productGalleries, ...rest } = validation.data;

    const payload = {
      ...rest,
      image: {
        url: image || null,
        fileId: imageFileId ?? null,
      },
      productGalleries: productGalleries.map((gallery) => ({
        displayPriority: gallery.displayPriority,
        image: {
          url: gallery.imageName || null,
          fileId: gallery.imageFileId ?? null,
        },
      })),
    };

    const response = await fetch(`${API_URL}/product`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در ساخت محصول", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "خطا در ساخت محصول" }, { status: 500 });
  }
}
