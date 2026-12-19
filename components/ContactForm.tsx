"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";

import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitContact } from "@/hooks/useContacts";
import {
  contactSubjectLabel,
  type ContactPayload,
} from "@/services/contactService";

type ContactFields = Omit<ContactPayload, "subject"> & { subject: string };

const initialFields: ContactFields = {
  fullName: "",
  phoneNumber: "",
  subject: "",
  message: "",
};

const subjectOptions = [1, 2, 3, 4, 5];

export default function ContactForm() {
  const submitContact = useSubmitContact();
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<Partial<ContactFields>>({});

  const updateField = (field: keyof ContactFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<ContactFields> = {};

    if (fields.fullName.trim().length < 2) {
      nextErrors.fullName = "نام خود را وارد کنید";
    }
    if (fields.phoneNumber.trim().length < 5) {
      nextErrors.phoneNumber = "شماره تماس معتبر وارد کنید";
    }
    if (!fields.subject) {
      nextErrors.subject = "موضوع پیام را انتخاب کنید";
    }
    if (fields.message.trim().length < 10) {
      nextErrors.message = "متن پیام باید حداقل ۱۰ کاراکتر باشد";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    try {
      await submitContact.mutateAsync({
        fullName: fields.fullName.trim(),
        phoneNumber: fields.phoneNumber.trim(),
        message: fields.message.trim(),
        subject: Number(fields.subject),
      });

      toast.success("پیام شما با موفقیت ارسال شد");
      setFields(initialFields);
      setErrors({});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "خطا در ارسال پیام");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <div className="space-y-2">
        <Label htmlFor="contact-name">نام و نام خانوادگی</Label>
        <Input
          id="contact-name"
          value={fields.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          placeholder="مثلاً علی رضایی"
          autoComplete="name"
          aria-invalid={Boolean(errors.fullName)}
          className="h-11 rounded-xl border-rose-100 bg-[#fffafb] focus-visible:border-rose-400 focus-visible:ring-rose-100"
        />
        {errors.fullName && <p className="text-xs text-red-600">{errors.fullName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-phone">شماره تماس</Label>
        <Input
          id="contact-phone"
          dir="ltr"
          value={fields.phoneNumber}
          onChange={(event) => updateField("phoneNumber", event.target.value)}
          placeholder="0912..."
          autoComplete="tel"
          aria-invalid={Boolean(errors.phoneNumber)}
          className="h-11 rounded-xl border-rose-100 bg-[#fffafb] focus-visible:border-rose-400 focus-visible:ring-rose-100"
        />
        {errors.phoneNumber && (
          <p className="text-xs text-red-600">{errors.phoneNumber}</p>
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
          {subjectOptions.map((subject) => (
            <option key={subject} value={subject}>
              {contactSubjectLabel(subject)}
            </option>
          ))}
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
            <p className="text-xs text-slate-400">
              اطلاعات حساس یا رمز عبور خود را ارسال نکنید.
            </p>
          )}
          <span className="text-xs text-slate-400">
            {fields.message.length} کاراکتر
          </span>
        </div>
      </div>

      <div className="sm:col-span-2">
        <Button
          type="submit"
          size="lg"
          disabled={submitContact.isPending}
          className="h-12 w-full bg-rose-600 text-white hover:bg-rose-700 sm:w-auto sm:px-8"
        >
          {submitContact.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          {submitContact.isPending ? "در حال ارسال..." : "ارسال پیام"}
        </Button>
      </div>
    </form>
  );
}
