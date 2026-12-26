import { PageHeader } from "@/components/layout/page-header";
import { RequestDetailView } from "@/features/requests/components/request-detail-view";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const requestId = decodeURIComponent((await params).requestId);
  return (
    <div className="space-y-6">
      <PageHeader title={`รายละเอียดคำขอ #${requestId}`} />
      <RequestDetailView requestId={requestId} />
    </div>
  );
}
