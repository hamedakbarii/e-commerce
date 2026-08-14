import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.API_URL || 'http://apiashop.runasp.net/api';

export async function GET() {
  try {
    const res = await fetch(`${API_URL}/FileStore`);
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const res = await fetch(`${API_URL}/FileStore`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}