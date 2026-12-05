export interface Faq {
  id: number;
  question: string;
  answer: string;
}

export interface FaqRequest {
  question: string;
  answer: string;
}

interface ApiEnvelope<T> {
  message: string | null;
  errors: string[];
  statusCode: number;
  data: T;
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);
  return body?.error || body?.message || "خطا در ارتباط با سرور";
}

function unwrapList(result: unknown): Faq[] {
  if (Array.isArray(result)) return result as Faq[];
  if (result && typeof result === "object" && "data" in result) {
    const data = (result as ApiEnvelope<unknown>).data;
    if (Array.isArray(data)) return data as Faq[];
  }
  return [];
}

export const faqService = {
  getFaqs: async (): Promise<Faq[]> => {
    const response = await fetch("/api/Faq");
    if (!response.ok) throw new Error(await getErrorMessage(response));
    const result = await response.json();
    return unwrapList(result);
  },

  createFaq: async (payload: FaqRequest) => {
    const response = await fetch("/api/Faq/Admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await getErrorMessage(response));
    return response.json().catch(() => null);
  },

  updateFaq: async (id: number, payload: FaqRequest) => {
    const response = await fetch(`/api/Faq/Admin/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await getErrorMessage(response));
    return response.json().catch(() => null);
  },

  deleteFaq: async (id: number) => {
    const response = await fetch(`/api/Faq/Admin/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error(await getErrorMessage(response));
    return response.json().catch(() => null);
  },
};
