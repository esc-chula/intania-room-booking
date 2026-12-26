import Link from "next/link";
import { Plus } from "lucide-react";
import { ScreenPlaceholder } from "@/components/layout/screen-placeholder";
import { Button } from "@/components/ui/button";

export default function UserHomePage() {
  return (
    <div className="space-y-4">
      <ScreenPlaceholder
        title="หน้าหลัก"
        epics="Epic 1 story 1, Epic 3 story 3"
        design={["User A - home.svg", "User B - home.svg"]}
      />
      <Button asChild>
        <Link href="/requests/new">
          <Plus aria-hidden />
          สร้างคำขอใหม่
        </Link>
      </Button>
    </div>
  );
}
