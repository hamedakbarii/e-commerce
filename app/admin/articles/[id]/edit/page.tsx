"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import ArticleForm, {
  articleToFormValues,
} from "../../_components/ArticleForm";
import { useAdminArticle, useUpdateArticle } from "@/hooks/useArticles";
import type { ArticleRequest } from "@/services/articleService";

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = use(params);
  const id = Number(idParam);
  const router = useRouter();
  const { data: article, isLoading, error } = useAdminArticle(id);
  const updateArticle = useUpdateArticle();

  const handleSubmit = async (payload: ArticleRequest) => {
    try {
      await updateArticle.mutateAsync({ id, payload });
      toast.success("مقاله با موفقیت ویرایش شد");
      router.push("/admin/articles");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ویرایش مقاله");
    }
  };

  if (!Number.isInteger(id) || id <= 0) {
    return <p className="text-red-600">شناسه مقاله نامعتبر است.</p>;
  }

  if (isLoading) {
    return <p className="text-gray-500">در حال دریافت مقاله...</p>;
  }

  if (error || !article) {
    return (
      <p className="text-red-600">
        {error instanceof Error ? error.message : "مقاله پیدا نشد."}
      </p>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold">ویرایش مقاله</h1>
        <p className="mt-1 text-gray-500">{article.title}</p>
      </div>
      <ArticleForm
        key={article.id}
        initialValues={articleToFormValues(article)}
        submitLabel="ذخیره تغییرات"
        loading={updateArticle.isPending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
