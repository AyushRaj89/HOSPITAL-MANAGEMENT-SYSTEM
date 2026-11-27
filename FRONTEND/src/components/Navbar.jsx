import React from 'react';

export default function Navbar({
  activeTab,
  setActiveTab,
  patientCount,
  doctorCount,
  bedCount,
  appointmentCount = 0,
  historyCount = 0,
  currentUser = null,
  onLogout,
  onOpenUserManagement,
}) {

  const getRoleBadgeStyle = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/40';
      case 'doctor':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/40';
      case 'receptionist':
      default:
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800/40';
    }
  };

  const getRoleIcon = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return '👑';
      case 'doctor':
        return '🩺';
      case 'receptionist':
      default:
        return '📋';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand/Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-lg shadow-teal-600/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 10.5V20a2 2 0 01-2 2H7a2 2 0 01-2-2v-9.5m14 0V9a2 2 0 00-2-2h-3m-7 3.5V9a2 2 0 012-2h3m0 0V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v2m7 0h-3"
              />
            </svg>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              MedFlow
            </span>
            <span className="ml-1 rounded-md bg-teal-50 px-1.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-400">
              HMS
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex space-x-1" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab('patients')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'patients'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Patients
            {patientCount > 0 && (
              <span className="ml-1 rounded-full bg-teal-100 px-1.5 py-0.2 text-[10px] font-semibold text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                {patientCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('doctors')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'doctors'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Doctors
            {doctorCount > 0 && (
              <span className="ml-1 rounded-full bg-indigo-100 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
                {doctorCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('beds')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'beds'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            🛏️ Beds
            {bedCount > 0 && (
              <span className="ml-1 rounded-full bg-teal-100 px-1.5 py-0.2 text-[10px] font-semibold text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                {bedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Appointments
            {appointmentCount > 0 && (
              <span className="ml-1 rounded-full bg-cyan-100 px-1.5 py-0.2 text-[10px] font-semibold text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-300">
                {appointmentCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Medical History
            {historyCount > 0 && (
              <span className="ml-1 rounded-full bg-teal-100 px-1.5 py-0.2 text-[10px] font-semibold text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right User & Role Info */}
        {currentUser && (
          <div className="flex items-center gap-2.5">
            {/* Static Role Badge */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${getRoleBadgeStyle(
                currentUser.role
              )}`}
            >
              <span>{getRoleIcon(currentUser.role)}</span>
              <span className="capitalize">{currentUser.role}</span>
            </div>

            {/* Staff Directory Modal Trigger (Admin only) */}
            {currentUser.role === 'admin' && onOpenUserManagement && (
              <button
                type="button"
                onClick={onOpenUserManagement}
                title="Manage Staff Accounts"
                className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>👥</span> Staff
              </button>
            )}

            {/* User Avatar & Logout */}
            <div className="flex items-center gap-1.5 pl-1">
              <div
                title={`${currentUser.name} (${currentUser.email})`}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold text-xs dark:bg-slate-800 dark:text-slate-200"
              >
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>

              <button
                type="button"
                onClick={onLogout}
                title="Sign Out"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400 cursor-pointer transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  className="h-4.5 w-4.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Sub-bar */}
      <div className="md:hidden flex overflow-x-auto border-t border-slate-100 px-4 py-2 space-x-1 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'dashboard' ? 'bg-teal-600 text-white' : 'text-slate-500'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('patients')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'patients' ? 'bg-teal-600 text-white' : 'text-slate-500'
          }`}
        >
          Patients ({patientCount})
        </button>
        <button
          onClick={() => setActiveTab('doctors')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'doctors' ? 'bg-indigo-600 text-white' : 'text-slate-500'
          }`}
        >
          Doctors ({doctorCount})
        </button>
        <button
          onClick={() => setActiveTab('beds')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'beds' ? 'bg-teal-600 text-white' : 'text-slate-500'
          }`}
        >
          Beds ({bedCount})
        </button>
        <button
          onClick={() => setActiveTab('appointments')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'appointments' ? 'bg-cyan-600 text-white' : 'text-slate-500'
          }`}
        >
          Appointments ({appointmentCount})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
            activeTab === 'history' ? 'bg-teal-600 text-white' : 'text-slate-500'
          }`}
        >
          History ({historyCount})
        </button>
      </div>
    </header>
  );
}
