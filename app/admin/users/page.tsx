"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  FaUsers,
  FaSearch,
  FaUserCheck,
  FaUserTimes,
  FaBan,
  FaPhone,
  FaCalendar,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAdminUsers } from "@/hooks/useUsers";
import { getFileUrl } from "@/services/fileStoreService";

const faNumber = new Intl.NumberFormat("fa-IR").format;
const itemsPerPage = 10;

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const deferredSearch = useDeferredValue(search);

  const { data, isLoading, isFetching, error, refetch } = useAdminUsers({
    PageNumber: currentPage,
    PageSize: itemsPerPage,
    Search: deferredSearch.trim() || undefined,
    Role: filterRole === "all" ? undefined : filterRole,
    Status: filterStatus === "all" ? undefined : filterStatus,
  });

  const users = useMemo(() => data?.users ?? [], [data]);
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + users.length, totalCount);

  const summary = data?.summary;
  const totalUsers = summary?.total ?? totalCount;
  const activeUsers =
    summary?.active ?? users.filter((user) => user.status === "active").length;
  const inactiveUsers =
    summary?.inactive ??
    users.filter((user) => user.status === "inactive").length;
  const blockedUsers =
    summary?.blocked ??
    users.filter((user) => user.status === "blocked").length;

  const stats = useMemo(
    () => [
      {
        title: "کل کاربران",
        value: totalUsers,
        icon: FaUsers,
        color: "bg-blue-500",
      },
      {
        title: "کاربران فعال",
        value: activeUsers,
        icon: FaUserCheck,
        color: "bg-green-500",
      },
      {
        title: "کاربران غیرفعال",
        value: inactiveUsers,
        icon: FaUserTimes,
        color: "bg-yellow-500",
      },
      {
        title: "کاربران مسدود",
        value: blockedUsers,
        icon: FaBan,
        color: "bg-red-500",
      },
    ],
    [activeUsers, blockedUsers, inactiveUsers, totalUsers],
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-500">مدیر</Badge>;
      case "customer":
        return <Badge variant="outline">مشتری</Badge>;
      default:
        return <Badge variant="secondary">{role || "—"}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">فعال</Badge>;
      case "inactive":
        return <Badge className="bg-yellow-500">غیرفعال</Badge>;
      case "blocked":
        return <Badge className="bg-red-500">مسدود</Badge>;
      default:
        return <Badge variant="secondary">{status || "—"}</Badge>;
    }
  };

  const pageStart = Math.max(1, Math.min(safePage - 2, totalPages - 4));
  const pageEnd = Math.min(totalPages, pageStart + 4);
  const pageNumbers = Array.from(
    { length: pageEnd - pageStart + 1 },
    (_, index) => pageStart + index,
  );

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
          <p className="mt-1 text-gray-500">
            مدیریت، جستجو و کنترل کاربران فروشگاه
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
        >
          <RefreshCw
            className={`ml-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          بروزرسانی
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="mt-1 text-2xl font-bold">
                    {faNumber(stat.value)}
                  </p>
                </div>
                <div className={`${stat.color} rounded-full p-3`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="جستجو بر اساس نام، ایمیل یا شماره..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="pr-10"
                />
              </div>
            </div>

            {/* Filter Role */}
            <select
              className="rounded-lg border px-3 py-2 text-sm"
              value={filterRole}
              onChange={(event) => {
                setFilterRole(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="فیلتر نقش"
            >
              <option value="all">همه نقش‌ها</option>
              <option value="Admin">مدیر</option>
              <option value="Customer">مشتری</option>
            </select>

            {/* Filter Status */}
            <select
              className="rounded-lg border px-3 py-2 text-sm"
              value={filterStatus}
              onChange={(event) => {
                setFilterStatus(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="فیلتر وضعیت"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="Active">فعال</option>
              <option value="Inactive">غیرفعال</option>
              <option value="Blocked">مسدود</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex h-56 items-center justify-center">
              <div className="text-center">
                <div className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="mt-2 text-gray-500">در حال دریافت کاربران...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-56 flex-col items-center justify-center gap-3 text-center">
              <p className="text-red-600">
                {error instanceof Error
                  ? error.message
                  : "خطا در دریافت کاربران"}
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                تلاش مجدد
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      کاربر
                    </th>
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      تماس
                    </th>
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      نقش
                    </th>
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      وضعیت
                    </th>
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      تاریخ عضویت
                    </th>
                    <th className="p-3 text-right text-sm font-semibold text-gray-600">
                      آخرین فعالیت
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="h-32 text-center text-sm text-gray-500"
                      >
                        کاربری مطابق فیلتر پیدا نشد.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => {
                      const avatarUrl = user.avatar
                        ? getFileUrl(user.avatar)
                        : "";

                      return (
                        <tr
                          key={user.id}
                          className="border-b hover:bg-gray-50"
                        >
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                {avatarUrl ? (
                                  <AvatarImage
                                    src={avatarUrl}
                                    alt={user.fullName}
                                  />
                                ) : null}
                                <AvatarFallback className="bg-primary/10 text-primary">
                                  {user.fullName.charAt(0) || "؟"}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.fullName}</p>
                                <p className="text-sm text-gray-500" dir="ltr">
                                  {user.email || user.userName || "—"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2 text-sm">
                              <FaPhone className="h-3 w-3 text-gray-400" />
                              <span dir="ltr">{user.phone || "—"}</span>
                            </div>
                          </td>
                          <td className="p-3">{getRoleBadge(user.role)}</td>
                          <td className="p-3">{getStatusBadge(user.status)}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-2 text-sm">
                              <FaCalendar className="h-3 w-3 text-gray-400" />
                              <span>{formatDate(user.joinDate)}</span>
                            </div>
                          </td>
                          <td className="p-3 text-sm text-gray-500">
                            {formatDate(user.lastActive)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!isLoading && !error && (
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            {totalCount > 0
              ? `نمایش ${faNumber(startIndex + 1)} تا ${faNumber(endIndex)} از ${faNumber(totalCount)} کاربر`
              : "هیچ کاربری یافت نشد"}
          </p>
          {totalPages > 1 && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() =>
                  setCurrentPage((prev) => Math.max(prev - 1, 1))
                }
              >
                قبلی
              </Button>
              {pageNumbers.map((page) => (
                <Button
                  key={page}
                  variant="outline"
                  size="sm"
                  className={
                    page === safePage
                      ? "bg-primary text-white hover:bg-primary/90 hover:text-white"
                      : ""
                  }
                  onClick={() => setCurrentPage(page)}
                >
                  {faNumber(page)}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
              >
                بعدی
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
