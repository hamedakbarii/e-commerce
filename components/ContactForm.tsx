"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactFields {
  name: string;
  contact: string;
  subject: string;
  message: string;
}

const initialFields: ContactFields = {
  name: "",
  contact: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<Partial<ContactFields>>({});

  const updateField = (field: keyof ContactFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<ContactFields> = {};

    if (fields.name.trim().length < 2) nextErrors.name = "نام خود را وارد کنید";
    if (fields.contact.trim().length < 5)
      nextErrors.contact = "ایمیل یا شماره تماس معتبر وارد کنید";
    if (!fields.subject.trim()) nextErrors.subject = "موضوع پیام را انتخاب کنید";
    if (fields.message.trim().length < 10)
      nextErrors.message = "متن پیام باید حداقل ۱۰ کاراکتر باشد";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const subject = encodeURIComponent(`[${fields.subject}] پیام از ${fields.name}`);
    const body = encodeURIComponent(
      `نام: ${fields.name}\nراه ارتباطی: ${fields.contact}\n\n${fields.message}`,
    );

    window.location.href = `mailto:support@ashop.ir?subject=${subject}&body=${body}`;
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <div className="space-y-2">
        <Label htmlFor="contact-name">نام و نام خانوادگی</Label>
        <Input
          id="contact-name"
          value={fields.name}
          onChange={(event) => updateField("name", event.target.value)}
          placeholder="مثلاً علی رضایی"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          className="h-11 rounded-xl border-rose-100 bg-[#fffafb] focus-visible:border-rose-400 focus-visible:ring-rose-100"
        />
        {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-value">ایمیل یا شماره تماس</Label>
        <Input
          id="contact-value"
          dir="ltr"
          value={fields.contact}
          onChange={(event) => updateField("contact", event.target.value)}
          placeholder="0912... یا name@example.com"
          autoComplete="email"
          aria-invalid={Boolean(errors.contact)}
          className="h-11 rounded-xl border-rose-100 bg-[#fffafb] focus-visible:border-rose-400 focus-visible:ring-rose-100"
        />
        {errors.contact && (
          <p className="text-xs text-red-600">{errors.contact}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="contact-subject">موضوع پیام</Label>
        <select
          id="contact-subject"
          value={fields.subject}
          onChange={(event) => updateField("subject", event.target.value)}
          className="h-11 w-full rounded-xl border border-rose-100 bg-[#fffafb] px-3 text-sm outline-none transition focus-visible:border-rose-400 focus-visible:ring-3 focus-visible:ring-rose-100"
          aria-invalid={Boolean(errors.subject)}
        >
          <option value="">انتخاب موضوع</option>
          <option value="راهنمایی پیش از خرید">راهنمایی پیش از خرید</option>
          <option value="پیگیری سفارش">پیگیری سفارش</option>
          <option value="بازگشت کالا">بازگشت کالا</option>
          <option value="همکاری با آشاپ">همکاری با آشاپ</option>
          <option value="سایر موارد">سایر موارد</option>
        </select>
        {errors.subject && (
          <p className="text-xs text-red-600">{errors.subject}</p>
        )}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="contact-message">متن پیام</Label>
        <Textarea
          id="contact-message"
          value={fields.message}
          onChange={(event) => updateField("message", event.target.value)}
          placeholder="چطور می‌توانیم کمکتان کنیم؟"
          className="min-h-36 resize-y rounded-xl border-rose-100 bg-[#fffafb] focus-visible:border-rose-400 focus-visible:ring-rose-100"
          aria-invalid={Boolean(errors.message)}
        />
        <div className="flex items-center justify-between gap-3">
          {errors.message ? (
            <p className="text-xs text-red-600">{errors.message}</p>
          ) : (
            <p className="text-xs text-slate-400">اطلاعات حساس یا رمز عبور خود را ارسال نکنید.</p>
          )}
          <span className="text-xs text-slate-400">{fields.message.length} کاراکتر</span>
        </div>
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="h-12 w-full bg-rose-600 text-white hover:bg-rose-700 sm:w-auto sm:px-8">
          ارسال از طریق ایمیل <Send />
        </Button>
      </div>
    </form>
  );
}
