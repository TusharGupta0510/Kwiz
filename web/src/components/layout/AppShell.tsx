import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import ErrorBoundary from '@components/common/ErrorBoundary'

export default function AppShell() {
  const location = useLocation()
  // Key on the top-level route segment so the page-enter transition replays on
  // navigation between major sections (but not on in-page param changes).
  const section = '/' + (location.pathname.split('/')[1] ?? '')

  return (
    <div className="flex flex-col h-screen">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <ErrorBoundary>
            <div key={section} className="page-enter min-h-full">
              <Outlet />
            </div>
          </ErrorBoundary>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
