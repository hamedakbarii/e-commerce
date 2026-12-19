"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useGeneralSettings } from "@/hooks/useGeneralSettings";
import {
  resolveSiteDescription,
  resolveSiteTitle,
} from "@/services/settingsService";

/** Applies general settings (title/description) to the public home page metadata. */
export default function SiteSettingsSync() {
  const pathname = usePathname();
  const { data: generalSettings } = useGeneralSettings();

  useEffect(() => {
    if (pathname !== "/" || !generalSettings) return;

    const siteTitle = resolveSiteTitle(generalSettings);
    const description = resolveSiteDescription(generalSettings);

    document.title = `${siteTitle} | خرید آنلاین مطمئن`;

    let meta = document.querySelector('meta[name="description"]');

    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }

    meta.setAttribute("content", description);
  }, [pathname, generalSettings]);

  return null;
}
