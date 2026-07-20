import LiveMetricsDashboard from '../components/LiveMetricsDashboard'
import UserManagementTable from '../components/UserManagementTable'
import ContentModerationPanel from '../components/ContentModerationPanel'
import PageWrapper from '@components/layout/PageWrapper'
import { useState } from 'react'
import clsx from 'clsx'

type Tab = 'metrics' | 'users' | 'content'

const TABS: { id: Tab; label: string }[] = [
  { id: 'metrics', label: 'Live Metrics' },
  { id: 'users',   label: 'Users' },
  { id: 'content', label: 'Content Moderation' },
]

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>('metrics')

  return (
    <PageWrapper title="Admin Dashboard">
      <div className="flex gap-2 mb-6 border-b border-slate-700">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={clsx(
              'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px',
              tab === t.id
                ? 'border-brand-600 text-brand-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'metrics' && <LiveMetricsDashboard />}
      {tab === 'users'   && <UserManagementTable />}
      {tab === 'content' && <ContentModerationPanel />}
    </PageWrapper>
  )
}
