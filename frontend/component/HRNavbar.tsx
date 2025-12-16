// components/HRNavbar.tsx
export default function HRNavbar() {
  return (
    <nav className="text-white shadow-lg" style={{ backgroundColor: '#68358fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold">HR Portal</h1>
          </div>
          <div className="flex space-x-6">
            <a href="/hr/dashboard" className="hover:text-purple-200 transition">
              Templates & Requisitions
            </a>
            <a href="/hr/applications" className="hover:text-purple-200 transition">
              Applications
            </a>
            <a href="/hr/interviews" className="hover:text-purple-200 transition">
              Interviews
            </a>
            <a href="/hr/offers" className="hover:text-purple-200 transition">
              Offers & Contracts
            </a>
            <a href="/careers" className="hover:text-purple-200 transition">
              Career Page
            </a>
            <a href="/hr/notifications" className="hover:text-purple-200 transition">
              Notifications
            </a>
          </div>
        </div>
      </div>
    </nav>
  )
}