"use client";

import { useSessionUser } from "@/features/auth/components/session-context";
import { NewRequestForm } from "@/features/requests/components/new/new-request-form";

export default function NewRequestPage() {
  const user = useSessionUser();
  return user ? <NewRequestForm user={user} /> : null;
}
