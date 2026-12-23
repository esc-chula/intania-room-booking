import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BUTTON_STATES } from "../lib/interaction";

const MAX_PAGES = 4;

type PaginationProps = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

// Up to four page numbers around the current one, which fits a 360px phone.
export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  const first = Math.max(1, Math.min(page - 1, pageCount - MAX_PAGES + 1));
  const pages = Array.from(
    { length: Math.min(MAX_PAGES, pageCount) },
    (_, index) => first + index,
  );

  return (
    <nav
      aria-label="เลือกหน้า"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="หน้าก่อนหน้า"
        className={BUTTON_STATES}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft aria-hidden />
      </Button>
      {pages.map((item) => (
        <Button
          key={item}
          variant={item === page ? "default" : "outline"}
          size="icon-lg"
          aria-label={`หน้า ${item}`}
          className={BUTTON_STATES}
          aria-current={item === page ? "page" : undefined}
          onClick={() => onChange(item)}
        >
          {item}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="หน้าถัดไป"
        className={BUTTON_STATES}
        disabled={page >= pageCount}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight aria-hidden />
      </Button>
    </nav>
  );
}
