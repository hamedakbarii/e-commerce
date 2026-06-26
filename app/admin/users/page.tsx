"use client";

import { useState } from "react";
import {
  FaUsers,
  FaSearch,
  FaEdit,
  FaTrash,
  FaCalendar,
  FaUserPlus,
  FaUserCheck,
  FaUserTimes,
  FaPhone,
  FaBan,
  FaEye,
  FaDownload,
} from "@/components/Icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // ===== داده‌های نمونه =====
  const users = [
    {
      id: "1",
      name: "احمد رضایی",
      email: "ahmad@email.com",
      phone: "۰۹۱۲-۱۲۳-۴۵۶۷",
      role: "admin",
      status: "active",
      joinDate: "۱۴۰۳/۰۱/۱۵",
      orders: 45,
      totalSpent: "$12,345",
      lastActive: "۲ ساعت پیش",
      avatar: "",
    },
    {
      id: "2",
      name: "سارا محمدی",
      email: "sara@email.com",
      phone: "۰۹۱۳-۲۳۴-۵۶۷۸",
      role: "customer",
      status: "active",
      joinDate: "۱۴۰۳/۰۲/۲۰",
      orders: 23,
      totalSpent: "$4,567",
      lastActive: "۱ روز پیش",
      avatar: "",
    },
    {
      id: "3",
      name: "علی کریمی",
      email: "ali@email.com",
      phone: "۰۹۱۴-۳۴۵-۶۷۸۹",
      role: "customer",
      status: "inactive",
      joinDate: "۱۴۰۲/۱۱/۰۵",
      orders: 12,
      totalSpent: "$2,345",
      lastActive: "۳ روز پیش",
      avatar: "",
    },
    {
      id: "4",
      name: "مریم حسینی",
      email: "maryam@email.com",
      phone: "۰۹۱۵-۴۵۶-۷۸۹۰",
      role: "customer",
      status: "blocked",
      joinDate: "۱۴۰۳/۰۳/۱۰",
      orders: 8,
      totalSpent: "$1,234",
      lastActive: "۵ روز پیش",
      avatar: "",
    },
    {
      id: "5",
      name: "رضا نوری",
      email: "reza@email.com",
      phone: "۰۹۱۶-۵۶۷-۸۹۰۱",
      role: "customer",
      status: "active",
      joinDate: "۱۴۰۳/۰۴/۰۱",
      orders: 34,
      totalSpent: "$8,901",
      lastActive: "۱ ساعت پیش",
      avatar: "",
    },
    {
      id: "6",
      name: "زهرا احمدی",
      email: "zahra@email.com",
      phone: "۰۹۱۷-۶۷۸-۹۰۱۲",
      role: "customer",
      status: "active",
      joinDate: "۱۴۰۲/۱۲/۱۵",
      orders: 56,
      totalSpent: "$15,678",
      lastActive: "۴ ساعت پیش",
      avatar: "",
    },
  ];

  // ===== آمار سریع =====
  const stats = [
    {
      title: "کل کاربران",
      value: users.length,
      icon: FaUsers,
      color: "bg-blue-500",
    },
    {
      title: "کاربران فعال",
      value: users.filter((u) => u.status === "active").length,
      icon: FaUserCheck,
      color: "bg-green-500",
    },
    {
      title: "کاربران غیرفعال",
      value: users.filter((u) => u.status === "inactive").length,
      icon: FaUserTimes,
      color: "bg-yellow-500",
    },
    {
      title: "کاربران مسدود",
      value: users.filter((u) => u.status === "blocked").length,
      icon: FaBan,
      color: "bg-red-500",
    },
  ];

  // ===== فیلتر کردن کاربران =====
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.phone.includes(search);
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus =
      filterStatus === "all" || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // ===== عملیات‌ها =====
  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map((u) => u.id));
    }
  };

  const handleSelectUser = (id: string) => {
    if (selectedUsers.includes(id)) {
      setSelectedUsers(selectedUsers.filter((uid) => uid !== id));
    } else {
      setSelectedUsers([...selectedUsers, id]);
    }
  };

  const handleDeleteUser = (id: string) => {
    if (confirm("آیا مطمئن هستید؟ این عملیات غیرقابل بازگشت است!")) {
      console.log("حذف کاربر:", id);
    }
  };

  const handleBulkAction = (action: string) => {
    if (selectedUsers.length === 0) {
      alert("لطفاً حداقل یک کاربر را انتخاب کنید");
      return;
    }
    if (
      confirm(
        `آیا ${selectedUsers.length} کاربر انتخاب شده را ${action} می‌کنید؟`,
      )
    ) {
      console.log(`عملیات ${action} روی کاربران:`, selectedUsers);
      setSelectedUsers([]);
    }
  };

  const handleExportUsers = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      alert("لیست کاربران با موفقیت دانلود شد!");
    }, 1500);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-500">مدیر</Badge>;
      case "customer":
        return <Badge variant="outline">مشتری</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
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
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
          <p className="text-gray-500 mt-1">
            مدیریت، جستجو و کنترل کاربران فروشگاه
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button
            variant="outline"
            onClick={handleExportUsers}
            disabled={isLoading}
          >
            <FaDownload className="ml-2 h-4 w-4" />
            {isLoading ? "در حال دریافت..." : "خروجی Excel"}
          </Button>
          <Button>
            <FaUserPlus className="ml-2 h-4 w-4" />
            کاربر جدید
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="جستجو بر اساس نام، ایمیل یا شماره..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>

            {/* Filter Role */}
            <select
              className="border rounded-lg px-3 py-2"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">همه نقش‌ها</option>
              <option value="admin">مدیر</option>
              <option value="customer">مشتری</option>
            </select>

            {/* Filter Status */}
            <select
              className="border rounded-lg px-3 py-2"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
              <option value="blocked">مسدود</option>
            </select>
          </div>

          {/* Bulk Actions */}
          {selectedUsers.length > 0 && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {selectedUsers.length} کاربر انتخاب شده
              </span>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("فعال")}
                >
                  <FaUserCheck className="ml-2 h-4 w-4" />
                  فعال‌سازی
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("غیرفعال")}
                >
                  <FaUserTimes className="ml-2 h-4 w-4" />
                  غیرفعال‌سازی
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleBulkAction("حذف")}
                >
                  <FaTrash className="ml-2 h-4 w-4" />
                  حذف
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedUsers([])}
                >
                  لغو انتخاب
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3 text-right">
                    <input
                      type="checkbox"
                      checked={
                        selectedUsers.length === filteredUsers.length &&
                        filteredUsers.length > 0
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    کاربر
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    تماس
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    نقش
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    وضعیت
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    تاریخ عضویت
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    فعالیت
                  </th>
                  <th className="text-right p-3 text-sm font-semibold text-gray-600">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {user.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2 text-sm">
                        <FaPhone className="h-3 w-3 text-gray-400" />
                        <span>{user.phone}</span>
                      </div>
                    </td>
                    <td className="p-3">{getRoleBadge(user.role)}</td>
                    <td className="p-3">{getStatusBadge(user.status)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2 text-sm">
                        <FaCalendar className="h-3 w-3 text-gray-400" />
                        <span>{user.joinDate}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-sm">
                        <p>سفارشات: {user.orders}</p>
                        <p className="text-gray-500 text-xs">
                          آخرین: {user.lastActive}
                        </p>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <FaEye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <FaEdit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          نمایش {filteredUsers.length} کاربر از {users.length} کاربر
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            قبلی
          </Button>
          <Button variant="outline" size="sm" className="bg-primary text-white">
            ۱
          </Button>
          <Button variant="outline" size="sm">
            ۲
          </Button>
          <Button variant="outline" size="sm">
            ۳
          </Button>
          <Button variant="outline" size="sm">
            بعدی
          </Button>
        </div>
      </div>
    </div>
  );
}
