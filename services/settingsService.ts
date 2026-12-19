export interface FooterImage {
  url: string | null;
  fileId: number | null;
}

export interface FooterQuickLink {
  title: string;
  address: string;
  isActive: boolean;
  order: number;
}

export interface FooterSocialNetwork {
  type: string;
  logo: FooterImage | null;
  address: string;
  isActive: boolean;
  order: number;
}

export interface FooterCompanyDocument {
  title: string;
  image: FooterImage | null;
  link: string;
}

export interface FooterStoreBenefit {
  title: string;
  iconName: string;
}

export interface FooterSettings {
  logo: FooterImage | null;
  title: string;
  landlinePhone: string;
  mobilePhone: string;
  companyAddress: string;
  quickLinksTitle: string;
  socialNetworksTitle: string;
  quickLinks: FooterQuickLink[];
  socialNetworks: FooterSocialNetwork[];
  companyDocuments: FooterCompanyDocument[];
  storeBenefits: FooterStoreBenefit[];
}

interface FooterSettingsResponse {
  message: string | null;
  errors: string[];
  statusCode: number;
  data: FooterSettings | null;
}

export interface GeneralSettings {
  logo: {
    url: string;
    fileId: number;
  } | null;
  siteTitle: string;
  description: string;
  homePageShowLatestProducts: boolean;
  homePageShowArticles: boolean;
  homePageShowBrands: boolean;
  homePageShowRecommendedProducts: boolean;
  homePageShowCategories: boolean;
}

interface GeneralSettingsResponse {
  message: string | null;
  errors: string[];
  statusCode: number;
  data: GeneralSettings | null;
}

export const DEFAULT_SITE_TITLE = "آشاپ";
export const DEFAULT_SITE_DESCRIPTION =
  "خرید آنلاین انواع کالای دیجیتال، مد و پوشاک و محصولات روزمره با ضمانت اصالت و ارسال سریع.";

/** The backend returns literal "string" placeholders until settings are saved. */
export function cleanSettingText(value?: string | null) {
  const trimmed = value?.trim() ?? "";

  return trimmed.toLowerCase() === "string" ? "" : trimmed;
}

export function resolveSiteTitle(settings?: GeneralSettings | null) {
  return cleanSettingText(settings?.siteTitle) || DEFAULT_SITE_TITLE;
}

export function resolveSiteDescription(settings?: GeneralSettings | null) {
  return cleanSettingText(settings?.description) || DEFAULT_SITE_DESCRIPTION;
}

export function resolveSiteLogo(settings?: GeneralSettings | null) {
  return cleanSettingText(settings?.logo?.url);
}

async function getErrorMessage(response: Response) {
  const body = await response.json().catch(() => null);

  return body?.error || body?.message || "خطا در دریافت تنظیمات فوتر";
}

export const settingsService = {
  getFooterSettings: async (): Promise<FooterSettings | null> => {
    const response = await fetch("/api/Settings/Footer");

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    const result = (await response.json()) as
      | FooterSettingsResponse
      | FooterSettings
      | null;

    if (result && typeof result === "object" && "data" in result) {
      return (result as FooterSettingsResponse).data ?? null;
    }

    return (result as FooterSettings | null) ?? null;
  },
  updateFooterSettings: async (payload: FooterSettings) => {
    const response = await fetch("/api/Settings/Admin/Footer", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(
        body?.error || body?.message || "خطا در ذخیره تنظیمات فوتر",
      );
    }

    return response.json().catch(() => null);
  },
  updateGeneralSettings: async (payload: GeneralSettings) => {
    const response = await fetch("/api/Settings/Admin/General", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(
        body?.error || body?.message || "خطا در ذخیره تنظیمات عمومی",
      );
    }

    return response.json().catch(() => null);
  },

  getGeneralSettings: async (): Promise<GeneralSettings | null> => {
    const response = await fetch("/api/Settings/General");

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(
        body?.error || body?.message || "خطا در دریافت تنظیمات عمومی",
      );
    }

    const result = (await response.json()) as
      | GeneralSettingsResponse
      | GeneralSettings
      | null;

    if (result && typeof result === "object" && "data" in result) {
      return (result as GeneralSettingsResponse).data ?? null;
    }

    return (result as GeneralSettings | null) ?? null;
  },
};
