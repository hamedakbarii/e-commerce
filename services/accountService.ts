import type { LoginPayload, LoginResult } from "@/app/login/types";

async function getErrorMessage(response: Response) {
  const data = await response.json().catch(() => null);
  return data?.error || data?.message || "خطا در ارتباط با سرور";
}

export const accountService = {
  login: async (payload: LoginPayload): Promise<LoginResult> => {
    const response = await fetch("/api/Account/Login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(await getErrorMessage(response));
    return response.json();
  },
  logout: async () => {
    const response = await fetch("/api/Account/Logout", { method: "POST" });
    if (!response.ok) throw new Error(await getErrorMessage(response));
  },
};
