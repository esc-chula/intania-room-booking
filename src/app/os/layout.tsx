import { AppShell } from "@/components/layout/app-shell";
import { osNavigation } from "@/config/navigation";
import { AuthGate } from "@/features/auth/components/auth-gate";

export default function OsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate area="os">
      {/* The OS frames lay content out in a 1500px block; the user frames fill the width. */}
      <AppShell
        subtitle="OS"
        navigation={osNavigation}
        contentClassName="max-w-[1500px]"
      >
        {children}
      </AppShell>
    </AuthGate>
  );
}
