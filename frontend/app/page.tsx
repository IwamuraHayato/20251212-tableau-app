import { TableauDashboard } from '@/components/tableau-dashboard'
import { HealthCheckButton } from '@/components/health-check-button'

export default function Home() {
  const dashboardUrl =
    process.env.NEXT_PUBLIC_TABLEAU_DASHBOARD_URL ||
    'https://public.tableau.com/views/WorldIndicators/GDPpercapita'

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tableau Dashboard App</h1>
              <p className="mt-1 text-sm text-gray-600">
                タブローダッシュボードとモダンアプリとの組み合わせ
              </p>
            </div>
            <div className="ml-4">
              <HealthCheckButton />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <TableauDashboard dashboardUrl={dashboardUrl} height="calc(100vh - 145px)" />
      </main>
    </div>
  )
}
