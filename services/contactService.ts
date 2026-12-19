export interface ContactPayload {
  fullName: string;
  phoneNumber: string;
  message: string;
  subject: number;
}

export interface ContactMessage {
  id: string | number;
  fullName: string;
  phoneNumber: string;
  message: string;
  subject: number;
  createdAt?: string;
  isRead?: boolean;
}

interface ContactListResponse {
  data?: {
    list?: Array<Record<string, unknown>>;
  };
}

const SUBJECTS: Record<number, string> = {
  1: "راهنمایی پیش از خرید",
  2: "پیگیری سفارش",
  3: "بازگشت کالا",
  4: "همکاری با آشاپ",
  5: "سایر موارد",
};

export function contactSubjectLabel(subject: number) {
  return SUBJECTS[subject] ?? "سایر موارد";
}

function readString(value: unknown) {
  return typeof value === "string" ? value : "";
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

export const contactService = {
  submit: async (payload: ContactPayload) => {
    const response = await fetch("/api/Contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json().catch(() => null);
  },

  getAdminMessages: async (): Promise<ContactMessage[]> => {
    const response = await fetch("/api/Contact/Admin", {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const body = (await response.json().catch(() => null)) as
      | ContactListResponse
      | null;
    const list = body?.data?.list;

    if (!Array.isArray(list)) return [];

    return list.map((item) => ({
      id: (item.id ?? item.contactId ?? "") as string | number,
      fullName:
        readString(item.fullName) ||
        readString(item.name) ||
        "بدون نام",
      phoneNumber:
        readString(item.phoneNumber) || readString(item.phone) || "—",
      message: readString(item.message),
      subject: Number(item.subject) || 5,
      createdAt:
        readString(item.createdAt) || readString(item.creationDate) || undefined,
      isRead: item.isRead === true,
    }));
  },
};
