import {
  useToastStore,
  type ToastOptions,
  type ToastType,
} from "@/store/toastStore";

function notify(type: ToastType, title: string, options?: ToastOptions) {
  return useToastStore.getState().addToast({
    type,
    title,
    description: options?.description,
    action: options?.action,
    duration: options?.duration,
  });
}

function dismiss(id: string) {
  useToastStore.getState().dismissToast(id);
}

export const toast = Object.assign(notify, {
  success: (title: string, options?: ToastOptions) =>
    notify("success", title, options),
  error: (title: string, options?: ToastOptions) =>
    notify("error", title, options),
  info: (title: string, options?: ToastOptions) =>
    notify("info", title, options),
  warning: (title: string, options?: ToastOptions) =>
    notify("warning", title, options),
  loading: (title: string, options?: ToastOptions) =>
    notify("loading", title, options),
  dismiss,
});
