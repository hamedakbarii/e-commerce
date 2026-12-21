import type { Metadata } from "next";
import "./globals.css";
import Header from "../components/Header";
import ConditionalFooter from "@/components/ConditionalFooter";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "آشاپ | خرید آنلاین مطمئن",
    template: "%s | آشاپ",
  },
  description:
    "خرید آنلاین انواع کالای دیجیتال، مد و پوشاک و محصولات روزمره با ضمانت اصالت و ارسال سریع.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col">
        <Providers>
          <Header />
          {children}
          <ConditionalFooter />
        </Providers>
      </body>
    </html>
  );
}
