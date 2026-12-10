import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildQueryString } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  basePath,
  params = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | number | undefined | null>;
}) {
  if (totalPages <= 1) return null;

  const prevHref = `${basePath}${buildQueryString({ ...params, page: page - 1 })}`;
  const nextHref = `${basePath}${buildQueryString({ ...params, page: page + 1 })}`;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-4 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Halaman {page} dari {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={prevHref}>
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft className="h-4 w-4" /> Sebelumnya
          </Button>
        )}
        {page < totalPages ? (
          <Button asChild variant="outline" size="sm">
            <Link href={nextHref}>
              Berikutnya <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Berikutnya <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
