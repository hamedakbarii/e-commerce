"use client";

import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>پروفایل کاربری</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="font-semibold">نام:</label>
            <p>{user?.name}</p>
          </div>
          <div>
            <label className="font-semibold">ایمیل:</label>
            <p>{user?.email}</p>
          </div>
          <div>
            <label className="font-semibold">نقش:</label>
            <p>{user?.role === "admin" ? "مدیر سایت" : "مشتری"}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="w-full"
          >
            خروج از حساب
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
