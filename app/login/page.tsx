"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    console.log("Email:", email, "Password:", password); // برای دیباگ

    if (email === "admin@store.com" && password === "admin123") {
      console.log("Admin login successful");
      // ذخیره در localStorage
      localStorage.setItem("admin_auth", "true");
      localStorage.setItem("admin_email", email);

      // روش مستقیم با replace
      window.location.replace("/admin");
    } else if (email === "user@test.com" && password === "123456") {
      console.log("User login successful");
      localStorage.setItem("user_auth", "true");
      localStorage.setItem("user_email", email);
      window.location.replace("/");
    } else {
      console.log("Login failed");
      setError("ایمیل یا رمز عبور اشتباه است");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            ورود به حساب کاربری
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">ایمیل</label>
              <Input
                type="email"
                placeholder="admin@store.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">رمز عبور</label>
              <Input
                type="password"
                placeholder="admin123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full">
              ورود
            </Button>
          </form>

          <div className="mt-4 p-3 bg-blue-50 rounded text-sm">
            <p className="font-bold">حساب تست:</p>
            <p>ادمین: admin@store.com / admin123</p>
            <p>کاربر: user@test.com / 123456</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
