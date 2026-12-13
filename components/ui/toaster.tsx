"use client";

import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useToastStore, type ToastType } from "@/store/toastStore";

const toastStyles: Record<ToastType, string> = {
  success: "border-emerald-100 bg-emerald-50 text-emerald-700",
  error: "border-rose-100 bg-rose-50 text-rose-700",
  info: "border-sky-100 bg-sky-50 text-sky-700",
  warning: "border-amber-100 bg-amber-50 text-amber-700",
  loading: "border-violet-100 bg-violet-50 text-violet-700",
};

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  return (
    <ToastProvider duration={3500} swipeDirection="right">
      {toasts.map((item) => (
        <Toast
          key={item.id}
          data-type={item.type}
          duration={item.duration ?? 3500}
          className={cn(toastStyles[item.type])}
          onOpenChange={(open) => {
            if (!open) dismissToast(item.id);
          }}
        >
          <div className="min-w-0 flex-1">
            <ToastTitle>{item.title}</ToastTitle>
            {item.description ? (
              <ToastDescription>{item.description}</ToastDescription>
            ) : null}
          </div>

          {item.action ? (
            <ToastAction
              altText={item.action.label}
              onClick={() => {
                item.action?.onClick();
                dismissToast(item.id);
              }}
            >
              {item.action.label}
            </ToastAction>
          ) : null}
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
