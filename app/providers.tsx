"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import CartSync from "@/components/CartSync";
import GlobalAuthModal from "@/components/GlobalAuthModal";
import SiteSettingsSync from "@/components/SiteSettingsSync";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // ۱ دقیقه
            gcTime: 5 * 60 * 1000, // ۵ دقیقه
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <CartSync />
      <SiteSettingsSync />
      {children}
      <GlobalAuthModal />
      <Toaster />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
