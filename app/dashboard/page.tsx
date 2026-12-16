import { DashboardContent } from "@/components/dashboard/dashboard-content"
import { AppShell } from "@/components/layout/app-shell"

export default function Page() {
  return (
    <AppShell title="Dashboard" description="Ringkasan akses dan aktivitas akun Anda">
      <DashboardContent />
    </AppShell>
  )
}
