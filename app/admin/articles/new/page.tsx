"use client";

import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import ArticleForm from "../_components/ArticleForm";
import { useCreateArticle } from "@/hooks/useArticles";
import type { ArticleRequest } from "@/services/articleService";

export default function NewArticlePage() {
  const router = useRouter();
  const createArticle = useCreateArticle();

  const handleSubmit = async (payload: ArticleRequest) => {
    try {
      await createArticle.mutateAsync(payload);
      toast.success("مقاله با موفقیت ایجاد شد");
      router.push("/admin/articles");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ایجاد مقاله");
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold">مقاله جدید</h1>
        <p className="mt-1 text-gray-500">ایجاد مقاله جدید</p>
      </div>
      <ArticleForm
        submitLabel="ایجاد مقاله"
        loading={createArticle.isPending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
