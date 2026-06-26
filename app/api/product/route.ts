import { NextResponse } from "next/server";

const API_URL = "http://apiashop.runasp.net/api";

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
