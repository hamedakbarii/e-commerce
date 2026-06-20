"use client";

import Link from "next/link";
import Logo from "./Logo";
import Searchbar from "./Searchbar";
import {
  FaCartShopping,
  FaUser,
  FaSignOutAlt,
  FaTachometerAlt,
} from "@/components/Icons";
import { Badge } from "./ui/badge";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Button } from "./ui/button";

const Header = () => {
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const { user, isLoggedIn, logout, isAdmin } = useAuthStore();
  const totalItems = getTotalItems();

  return (
    <div
      className="w-full flex justify-between items-center p-4 border-b"
      dir="rtl"
    >
      <Logo />

      <Searchbar />

      <div className="flex gap-4 items-center">
        {/* لینک ادمین (فقط برای ادمین‌ها) */}
        {isLoggedIn && isAdmin() && (
          <Link href="/admin" className="hover:text-primary">
            <FaTachometerAlt size={15} />
          </Link>
        )}

        {/* سبد خرید */}
        <div className="relative">
          <FaCartShopping size={15} />
          {totalItems > 0 && (
            <Badge className="absolute -top-4 -right-4 bg-red-500">
              {totalItems}
            </Badge>
          )}
        </div>

        {/* دکمه‌های کاربری */}
        {isLoggedIn ? (
          <div className="flex gap-5 items-center">
            <Link href="/profile" className="hover:text-primary">
              <FaUser size={15} />
            </Link>
            <button onClick={logout} className="hover:text-red-500">
              <FaSignOutAlt size={15} />
            </button>
          </div>
        ) : (
          <Link href="/login">
            <Button variant="outline" size="sm">
              ورود / ثبت نام
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Header;
