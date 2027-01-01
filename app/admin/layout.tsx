"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaBox,
  FaShoppingCart,
  FaUsers,
  FaChartLine,
  FaGlobe,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaTag,
  FaBookmark,
  FaQuestionCircle,
  FaCrown,
  FaStore,
  FaPalette,
  FaCog,
} from "@/components/Icons";
import { accountService } from "@/services/accountService";
import { useAuthStore } from "@/store/authStore";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  // useEffect(() => {
  //   const checkMobile = () => {
  //     setIsMobile(window.innerWidth < 768);
  //     if (window.innerWidth < 768) {
  //       setSidebarOpen(false);
  //     } else {
  //       setSidebarOpen(true);
  //     }
  //   };

  //   checkMobile();
  //   window.addEventListener("resize", checkMobile);
  //   return () => window.removeEventListener("resize", checkMobile);
  // }, []);

  const menuItems = [
    { name: "داشبورد", href: "/admin", icon: FaTachometerAlt },
    { name: "محصولات", href: "/admin/products", icon: FaBox },
    { name: "دسته‌بندی‌ها", href: "/admin/categories", icon: FaTag },
    { name: "برندها", href: "/admin/brands", icon: FaCrown },
    { name: "شرکت‌ها", href: "/admin/companies", icon: FaStore },
    { name: "رنگ‌ها", href: "/admin/colors", icon: FaPalette },
    { name: "ویژگی‌های محصول", href: "/admin/product-features", icon: FaCog },
    { name: "مقالات", href: "/admin/articles", icon: FaBookmark },
    { name: "سوالات متداول", href: "/admin/faqs", icon: FaQuestionCircle },
    { name: "سفارشات", href: "/admin/orders", icon: FaShoppingCart },
    { name: "کاربران", href: "/admin/users", icon: FaUsers },
    { name: "بنر", href: "/admin/banner", icon: FaChartLine },
    { name: "تنظیمات", href: "/admin/settings", icon: FaGlobe },
  ];

  const handleLogout = async () => {
    try {
      await accountService.logout();
    } finally {
      logout();
      window.location.replace("/");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* sidebar panel */}
      <aside
        dir="rtl"
        className={`fixed right-0 top-0 h-full bg-white shadow-xl z-50 transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-0 md:w-20"
        } overflow-hidden`}
      >
        <div className="flex flex-col h-full">
          {/* لوگو */}
          <div className={`p-4.5 border-b ${!sidebarOpen && "md:px-4"}`}>
            {sidebarOpen ? (
              <h1 className="text-xl font-bold text-primary">پنل مدیریت</h1>
            ) : (
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
                <FaTachometerAlt className="h-4 w-4 text-white" />
              </div>
            )}
          </div>

          {/* منو */}
          <nav className="flex-1 py-6 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary border-r-4 border-primary"
                      : "text-gray-700 hover:bg-gray-100"
                  } ${!sidebarOpen && "md:justify-center md:px-4"}`}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {sidebarOpen && <span>{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          {/* logout */}
          <div className="p-4 border-t">
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 w-full px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors ${
                !sidebarOpen && "md:justify-center"
              }`}
            >
              <FaSignOutAlt className="h-5 w-5 shrink-0" />
              {sidebarOpen && <span>خروج</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* دکمه توگل سایدبار */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 right-4 z-50 md:hidden bg-white p-2 rounded-lg shadow-lg"
      >
        {sidebarOpen ? (
          <FaTimes className="h-5 w-5" />
        ) : (
          <FaBars className="h-5 w-5" />
        )}
      </button>

      <main
        className={`transition-all duration-300 ${
          sidebarOpen ? "mr-64" : "mr-0 md:mr-20"
        }`}
      >
        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
