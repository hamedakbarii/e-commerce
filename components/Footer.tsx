"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  BadgeCheck,
  Headphones,
  Link2,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaPinterest,
  FaTwitter,
  FaYoutube,
} from "@/components/Icons";
import Logo from "@/components/Logo";
import { useFooterSettings } from "@/hooks/useFooterSettings";
import { getFileUrl } from "@/services/fileStoreService";
import type {
  FooterImage,
  FooterSocialNetwork,
} from "@/services/settingsService";

const benefitIcons: Record<string, LucideIcon> = {
  badgecheck: BadgeCheck,
  badge: BadgeCheck,
  check: BadgeCheck,
  shieldcheck: ShieldCheck,
  shield: ShieldCheck,
  security: ShieldCheck,
  packagecheck: PackageCheck,
  package: PackageCheck,
  box: PackageCheck,
  truck: PackageCheck,
  shipping: PackageCheck,
  delivery: PackageCheck,
  headphones: Headphones,
  headset: Headphones,
  support: Headphones,
  phone: Phone,
  call: Phone,
};

<<<<<<< HEAD
function resolveBenefitIcon(iconName?: string | null) {
  const key = (iconName ?? "")
    .toLowerCase()
    .replace(/^fa[-_]/, "")
    .replace(/[^a-z0-9]/g, "");
=======
const customerGuideLinks = [
  { title: "پرسش‌های متداول", address: "/faq" },
  { title: "روش‌های ارسال", address: "/contact-us" },
  { title: "شرایط بازگشت", address: "/contact-us" },
  { title: "قوانین خرید", address: "/contact-us" },
];
>>>>>>> c7a2c04740035649e720e2c9ebaa80ca489058c1

  return benefitIcons[key] ?? BadgeCheck;
}

function getFooterImageUrl(image?: FooterImage | null) {
  const url = image?.url?.trim();

  return url ? getFileUrl(url) : "";
}

function normalizePhoneHref(phone: string) {
  const cleaned = phone.replace(/[^\d+]/g, "");

  return `tel:${cleaned}`;
}

function isExternalAddress(address: string) {
  return /^https?:\/\//i.test(address);
}

function socialBrandIcon(type?: string | null) {
  const value = (type ?? "").toLowerCase();

  if (value.includes("instagram") || value.includes("اینستاگرام")) {
    return <FaInstagram className="size-4" />;
  }
  if (value.includes("facebook") || value.includes("فیسبوک")) {
    return <FaFacebook className="size-4" />;
  }
  if (
    value.includes("twitter") ||
    value.includes("x") ||
    value.includes("توییتر")
  ) {
    return <FaTwitter className="size-4" />;
  }
  if (value.includes("youtube") || value.includes("یوتیوب")) {
    return <FaYoutube className="size-4" />;
  }
  if (value.includes("linkedin") || value.includes("لینکدین")) {
    return <FaLinkedin className="size-4" />;
  }
  if (value.includes("pinterest") || value.includes("پینترست")) {
    return <FaPinterest className="size-4" />;
  }

  return null;
}

function SocialIcon({ social }: { social: FooterSocialNetwork }) {
  const imageUrl = getFooterImageUrl(social.logo);

  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={social.type || "شبکه اجتماعی"}
        width={16}
        height={16}
        className="size-4 rounded-sm object-contain"
      />
    );
  }

  return socialBrandIcon(social.type) ?? <Link2 className="size-4" />;
}

function FooterLink({
  address,
  className,
  children,
}: {
  address: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternalAddress(address)) {
    return (
      <a href={address} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={address || "/"} className={className}>
      {children}
    </Link>
  );
}

export default function Footer() {
  const { data } = useFooterSettings();

  const title = data?.title?.trim() || "آشاپ";
  const logoAddress = data?.logo?.url?.trim() || "";
  const landlinePhone = data?.landlinePhone?.trim() || "";
  const mobilePhone = data?.mobilePhone?.trim() || "";
  const companyAddress = data?.companyAddress?.trim() || "";
  const quickLinksTitle = data?.quickLinksTitle?.trim() || "دسترسی سریع";
  const socialNetworksTitle = data?.socialNetworksTitle?.trim() || "شبکه‌های اجتماعی";

  const quickLinks = (data?.quickLinks ?? [])
    .filter((link) => link.isActive && link.title?.trim())
    .sort((a, b) => a.order - b.order);

  const socialNetworks = (data?.socialNetworks ?? [])
    .filter((social) => social.isActive && social.address?.trim())
    .sort((a, b) => a.order - b.order);

  const companyDocuments = (data?.companyDocuments ?? []).filter(
    (document) => document.title?.trim() || document.image?.url,
  );

  const storeBenefits = (data?.storeBenefits ?? []).filter((benefit) =>
    benefit.title?.trim(),
  );

  return (
    <footer
      className="mt-auto border-t border-rose-100 bg-white text-slate-700"
      dir="rtl"
    >
      {storeBenefits.length > 0 ? (
        <div className="bg-[#2b1118] text-white">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-7 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {storeBenefits.map((benefit, index) => {
              const Icon = resolveBenefitIcon(benefit.iconName);

              return (
                <div
                  key={`${benefit.title}-${index}`}
                  className="flex items-center gap-3"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
                    <Icon className="size-5" />
                  </span>
                  <p className="text-sm font-black">{benefit.title}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo title={title} logoAddress={logoAddress} />

            {companyDocuments.length > 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {companyDocuments.map((document, index) => {
                  const imageUrl = getFooterImageUrl(document.image);
                  const content = imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={document.title || "مستند شرکت"}
                      width={90}
                      height={90}
                      className="h-16 w-auto rounded-lg border border-slate-100 bg-white object-contain p-1"
                    />
                  ) : (
                    <span className="flex h-16 items-center rounded-lg border border-slate-100 px-4 text-xs font-bold text-slate-500">
                      {document.title}
                    </span>
                  );

                  return document.link?.trim() ? (
                    <FooterLink
                      key={`${document.title}-${index}`}
                      address={document.link.trim()}
                      className="transition hover:opacity-80"
                    >
                      {content}
                    </FooterLink>
                  ) : (
                    <span key={`${document.title}-${index}`}>{content}</span>
                  );
                })}
              </div>
            ) : null}
          </div>

          {quickLinks.length > 0 ? (
            <div>
              <h2 className="flex items-center gap-2 font-black text-slate-900">
                <span className="h-5 w-1 rounded-full bg-rose-600" />
                {quickLinksTitle}
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-slate-500">
                {quickLinks.map((link, index) => (
                  <li key={`${link.title}-${link.address}-${index}`}>
                    <FooterLink
                      address={link.address?.trim() || "/"}
                      className="inline-flex items-center gap-1 transition hover:translate-x-[-2px] hover:text-rose-600"
                    >
                      <ArrowLeft className="size-3" /> {link.title}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {landlinePhone || mobilePhone || companyAddress ? (
            <div>
              <h2 className="flex items-center gap-2 font-black text-slate-900">
                <span className="h-5 w-1 rounded-full bg-rose-600" />
                راه‌های ارتباطی
              </h2>
              <div className="mt-5 space-y-4 text-sm text-slate-500">
                {landlinePhone ? (
                  <a
                    href={normalizePhoneHref(landlinePhone)}
                    className="flex items-center gap-3 transition hover:text-rose-600"
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                      <Phone className="size-4" />
                    </span>
                    {landlinePhone}
                  </a>
                ) : null}
                {mobilePhone ? (
                  <a
                    href={normalizePhoneHref(mobilePhone)}
                    className="flex items-center gap-3 transition hover:text-rose-600"
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                      <Phone className="size-4" />
                    </span>
                    {mobilePhone}
                  </a>
                ) : null}
                {companyAddress ? (
                  <p className="flex items-start gap-3 leading-7">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                      <MapPin className="size-4" />
                    </span>
                    {companyAddress}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {socialNetworks.length > 0 ? (
            <div>
              <h2 className="flex items-center gap-2 font-black text-slate-900">
                <span className="h-5 w-1 rounded-full bg-rose-600" />
                {socialNetworksTitle}
              </h2>
              <div className="mt-5 flex flex-col gap-3 text-sm text-slate-500">
                {socialNetworks.map((social, index) => (
                  <a
                    key={`${social.type}-${social.address}-${index}`}
                    href={social.address}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 transition hover:text-rose-600"
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                      <SocialIcon social={social} />
                    </span>
                    {social.type || "شبکه اجتماعی"}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-10 border-t border-rose-100 pt-6 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {title}؛ تمامی حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}
