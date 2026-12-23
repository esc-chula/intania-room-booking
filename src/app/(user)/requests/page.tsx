import { PageHeader } from "@/components/layout/page-header";
import { RequestListView } from "@/features/requests/components/request-list-view";

export default function RequestHistoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="ประวัติคำขอ" />
      <RequestListView />
    </div>
  );
}
