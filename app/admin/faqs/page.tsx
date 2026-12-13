"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import { FaPlus, FaEdit, FaTrash, FaTimes } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateFaq, useDeleteFaq, useFaqs, useUpdateFaq } from "@/hooks/useFaqs";
import type { Faq } from "@/services/faqService";

const emptyForm = { question: "", answer: "" };

export default function AdminFaqsPage() {
  const { data: faqs = [], isLoading, error, refetch } = useFaqs();
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq();
  const deleteFaq = useDeleteFaq();

  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [showForm, setShowForm] = useState(false);

  const reset = () => {
    setForm(emptyForm);
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (faq: Faq) => {
    setEditing(faq);
    setForm({ question: faq.question, answer: faq.answer });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = form.question.trim();
    const answer = form.answer.trim();
    if (!question || !answer) {
      toast.error("سوال و پاسخ الزامی هستند");
      return;
    }

    try {
      if (editing) {
        await updateFaq.mutateAsync({ id: editing.id, payload: { question, answer } });
        toast.success("سوال ویرایش شد");
      } else {
        await createFaq.mutateAsync({ question, answer });
        toast.success("سوال ایجاد شد");
      }
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ذخیره سوال");
    }
  };

  const handleDelete = async (faq: Faq) => {
    if (!confirm(`سوال «${faq.question}» حذف شود؟`)) return;
    try {
      await deleteFaq.mutateAsync(faq.id);
      toast.success("سوال حذف شد");
      if (editing?.id === faq.id) reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در حذف سوال");
    }
  };

  const saving = createFaq.isPending || updateFaq.isPending;

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">سوالات متداول</h1>
          <p className="mt-1 text-gray-500">مدیریت سوالات متداول سایت</p>
        </div>
        <Button
          onClick={() => {
            if (showForm && !editing) reset();
            else {
              setEditing(null);
              setForm(emptyForm);
              setShowForm((v) => !v);
            }
          }}
        >
          {showForm && !editing ? <FaTimes /> : <FaPlus />}
          {showForm && !editing ? "بستن فرم" : "سوال جدید"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editing ? "ویرایش سوال" : "سوال جدید"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="faq-question">سوال</Label>
                <Input
                  id="faq-question"
                  value={form.question}
                  onChange={(e) => setForm((c) => ({ ...c, question: e.target.value }))}
                  placeholder="متن سوال"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="faq-answer">پاسخ</Label>
                <textarea
                  id="faq-answer"
                  className="min-h-28 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  value={form.answer}
                  onChange={(e) => setForm((c) => ({ ...c, answer: e.target.value }))}
                  placeholder="متن پاسخ"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={reset}>
                  انصراف
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "در حال ذخیره..." : editing ? "ذخیره تغییرات" : "ثبت سوال"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-gray-500">
              در حال دریافت سوالات...
            </div>
          ) : error ? (
            <div className="flex h-40 flex-col items-center justify-center gap-3">
              <p className="text-red-600">{(error as Error).message}</p>
              <Button variant="outline" onClick={() => refetch()}>
                تلاش مجدد
              </Button>
            </div>
          ) : faqs.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-gray-500">
              سوالی ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y">
              {faqs.map((faq, index) => (
                <div key={faq.id} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">
                      {index + 1}. {faq.question}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                      {faq.answer}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => startEdit(faq)}>
                      <FaEdit />
                      ویرایش
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                      disabled={deleteFaq.isPending}
                      onClick={() => handleDelete(faq)}
                    >
                      <FaTrash />
                      حذف
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
