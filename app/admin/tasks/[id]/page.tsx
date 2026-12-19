"use client";

import { useParams } from "next/navigation";

import { FaArrowRight } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTaskStore } from "@/store/taskStore";

export default function TaskDetailsPage() {
  const params = useParams<{ id: string }>();
  const task = useTaskStore((state) =>
    state.tasks.find((item) => item.id === params.id),
  );

  const createdAt = task
    ? new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(task.createdAt))
    : "";

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => window.close()}
          className="size-10 rounded-full border border-rose-100 text-rose-700 hover:bg-rose-50"
          aria-label="بستن"
        >
          <FaArrowRight className="size-4" />
        </Button>
        <h1 className="text-2xl font-extrabold text-slate-800">جزئیات تسک</h1>
      </div>

      {task ? (
        <Card className="max-w-2xl border-rose-100">
          <CardHeader>
            <CardTitle className="text-lg">{task.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <span className="font-bold text-slate-500">توضیحات:</span>
              <p className="mt-1 whitespace-pre-wrap text-slate-700">
                {task.description || "توضیحی ثبت نشده است."}
              </p>
            </div>
            <div>
              <span className="font-bold text-slate-500">تاریخ ایجاد:</span>
              <p className="mt-1 text-slate-700">{createdAt}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="max-w-2xl border-rose-100">
          <CardContent className="py-10 text-center text-sm text-slate-500">
            تسک مورد نظر پیدا نشد.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
