"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { toast } from "@/lib/toast";
import TaskTitleAutocomplete from "@/components/TaskTitleAutocomplete";
import { FaArrowRight } from "@/components/Icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTaskStore } from "@/store/taskStore";

export default function NewTaskPage() {
  const router = useRouter();
  const addTask = useTaskStore((state) => state.addTask);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("عنوان تسک الزامی است");
      return;
    }

    addTask({ title: title.trim(), description: description.trim() });
    toast.success("تسک ایجاد شد");
    setTitle("");
    setDescription("");
  };

  return (
    <div className="container mx-auto px-4 py-6" dir="rtl">
      <div className="mb-6 flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="size-10 rounded-full border border-rose-100 text-rose-700 hover:bg-rose-50"
          aria-label="بازگشت"
        >
          <FaArrowRight className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">
            ایجاد تسک جدید
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            با تایپ عنوان، آخرین تسکها در لیست زیر نمایش داده میشوند
          </p>
        </div>
      </div>

      <Card className="max-w-2xl border-rose-100">
        <CardHeader>
          <CardTitle className="text-lg">اطلاعات تسک</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="task-title">عنوان تسک</Label>
              <TaskTitleAutocomplete value={title} onChange={setTitle} />
              <p className="text-xs text-slate-400">
                با کلیک روی هر تسک در لیست، آن تسک در تب جدید باز میشود.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">توضیحات</Label>
              <Input
                id="task-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="توضیح مختصر تسک..."
              />
            </div>

            <Button type="submit" className="w-full bg-rose-600 text-white hover:bg-rose-700">
              ایجاد تسک
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
