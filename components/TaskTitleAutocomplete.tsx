"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useTaskStore } from "@/store/taskStore";

interface TaskTitleAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TaskTitleAutocomplete({
  value,
  onChange,
}: TaskTitleAutocompleteProps) {
  const tasks = useTaskStore((state) => state.tasks);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const suggestions = useMemo(() => {
    const query = value.trim().toLowerCase();

    return [...tasks]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((task) => !query || task.title.toLowerCase().includes(query))
      .slice(0, 6);
  }, [tasks, value]);

  const openTask = (id: string) => {
    window.open(`/admin/tasks/${id}`, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <Input
        value={value}
        autoComplete="off"
        placeholder="عنوان تسک را وارد کنید..."
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
      />

      {open ? (
        <div
          className={cn(
            "absolute inset-x-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-xl border border-rose-100 bg-white p-1.5 shadow-lg",
          )}
        >
          <p className="px-2 pb-1 pt-1.5 text-[11px] font-bold text-slate-400">
            آخرین تسکها
          </p>

          {suggestions.length === 0 ? (
            <p className="px-2 py-4 text-center text-xs text-slate-400">
              تسکی یافت نشد
            </p>
          ) : (
            suggestions.map((task) => (
              <button
                type="button"
                key={task.id}
                onClick={() => openTask(task.id)}
                className="flex w-full flex-col gap-0.5 rounded-lg px-2 py-2 text-right transition hover:bg-rose-50"
              >
                <span className="truncate text-sm font-semibold text-slate-800">
                  {task.title}
                </span>
                {task.description ? (
                  <span className="line-clamp-1 text-xs text-slate-400">
                    {task.description}
                  </span>
                ) : null}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
