"use client";

import { Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminContacts } from "@/hooks/useContacts";
import { contactSubjectLabel } from "@/services/contactService";

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AdminContactsPage() {
  const { data: contacts = [], isLoading, error, refetch } = useAdminContacts();

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">پیامهای تماس</h1>
          <p className="mt-1 text-sm text-gray-500">
            پیامهای ارسالشده از فرم تماس با ما
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading}
        >
          <RefreshCw className={`ml-2 size-4 ${isLoading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            لیست پیامها ({contacts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-56 items-center justify-center text-gray-500">
              <div className="text-center">
                <Loader2 className="mx-auto size-8 animate-spin text-rose-600" />
                <p className="mt-3 text-sm">در حال دریافت پیامها...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-56 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-red-600">
                {error instanceof Error ? error.message : "خطا در دریافت پیامها"}
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                تلاش مجدد
              </Button>
            </div>
          ) : contacts.length === 0 ? (
            <div className="flex h-56 items-center justify-center text-sm text-gray-500">
              هیچ پیامی ثبت نشده است.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">#</TableHead>
                    <TableHead className="text-right">نام</TableHead>
                    <TableHead className="text-right" dir="ltr">
                      شماره تماس
                    </TableHead>
                    <TableHead className="text-right">موضوع</TableHead>
                    <TableHead className="text-right">پیام</TableHead>
                    <TableHead className="text-right">تاریخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.map((contact, index) => (
                    <TableRow key={contact.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{index + 1}</TableCell>
                      <TableCell className="font-medium">
                        {contact.fullName}
                      </TableCell>
                      <TableCell dir="ltr" className="text-left text-gray-500">
                        {contact.phoneNumber}
                      </TableCell>
                      <TableCell>
                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                          {contactSubjectLabel(contact.subject)}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <p className="line-clamp-2 text-sm text-gray-600">
                          {contact.message}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-gray-500">
                        {formatDate(contact.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
