import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ShowAllLinkProps {
  href: string;
  label?: string;
  className?: string;
}

export default function ShowAllLink({
  href,
  label = "مشاهده همه",
  className,
}: ShowAllLinkProps) {
  return (
    <Button
      asChild
      variant="outline"
      size="sm"
      className={cn(
        "h-10 shrink-0 rounded-xl border-rose-100 bg-white text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700",
        className,
      )}
    >
      <Link href={href}>
        {label}
        <ArrowLeft className="size-4" />
      </Link>
    </Button>
  );
}
