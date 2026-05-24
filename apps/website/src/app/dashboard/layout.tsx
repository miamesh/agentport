import DashboardNav from '@/components/DashboardNav'

export const metadata = {
  title: 'Dashboard — AgentPort',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboard-wrap">
      <DashboardNav />
      <main className="dashboard-content">
        {children}
      </main>
    </div>
  )
}
