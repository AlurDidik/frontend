import { DashboardContent } from "@/components/dashboard/dashboard-content"
import { AppShell } from "@/components/layout/app-shell"
import { t } from "@/lib/locales"

export default function Page() {
  return (
    <AppShell title={t.dashboard.title} description={t.dashboard.description}>
      <DashboardContent />
    </AppShell>
  )
}
