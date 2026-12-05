import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleDetails from "@/components/ArticleDetails";

export const metadata: Metadata = {
  title: "مقاله",
  description: "مطالعه مقالات و راهنمای خرید فروشگاه آشاپ.",
};

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!slug) notFound();

  return <ArticleDetails slug={slug} />;
}
