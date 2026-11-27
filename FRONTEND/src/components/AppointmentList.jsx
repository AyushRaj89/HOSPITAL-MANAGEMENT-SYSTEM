import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AppointmentList({
  appointments = [],
  doctors = [],
  patients = [],
  onAddAppointmentClick,
  onViewDetails,
  onEdit,
  onCancel,
  onComplete,
}) {
  const { isAdmin, isDoctor } = useAuth();
  const canComplete = isAdmin || isDoctor;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'Scheduled', 'Completed', 'Cancelled', 'Today'
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [patientFilter, setPatientFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-asc'); // 'date-asc', 'date-desc', 'newest'
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

  // Helpers for date calculations
  const isTodayDate = (dateString) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const getRelativeDateLabel = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    d.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffTime = d.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
    if (diffDays < -1) return 'Past';
    return '';
  };

  // Stats calculation
  const totalCount = appointments.length;
  const todayCount = appointments.filter((a) => isTodayDate(a.date)).length;
  const scheduledCount = appointments.filter((a) => a.status === 'Scheduled').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const cancelledCount = appointments.filter((a) => a.status === 'Cancelled').length;

  // Filter and sort appointments
  const processedAppointments = useMemo(() => {
    let result = [...appointments];

    // Search query filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (a) =>
          (a.patient?.name && a.patient.name.toLowerCase().includes(q)) ||
          (a.patient?.disease && a.patient.disease.toLowerCase().includes(q)) ||
          (a.doctor?.name && a.doctor.name.toLowerCase().includes(q)) ||
          (a.doctor?.specialization && a.doctor.specialization.toLowerCase().includes(q)) ||
          (a.reason && a.reason.toLowerCase().includes(q)) ||
          (a.time && a.time.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (statusFilter === 'Today') {
      result = result.filter((a) => isTodayDate(a.date));
    } else if (statusFilter !== 'All') {
      result = result.filter((a) => a.status === statusFilter);
    }

    // Doctor filter
    if (doctorFilter !== 'All') {
      result = result.filter((a) => {
        const docId = a.doctor?._id || a.doctor;
        return docId === doctorFilter;
      });
    }

    // Patient filter
    if (patientFilter !== 'All') {
      result = result.filter((a) => {
        const pId = a.patient?._id || a.patient;
        return pId === patientFilter;
      });
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.date || 0).getTime();
      const dateB = new Date(b.date || 0).getTime();

      switch (sortBy) {
        case 'date-desc':
          return dateB - dateA;
        case 'newest':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'date-asc':
        default:
          return dateA - dateB;
      }
    });

    return result;
  }, [appointments, searchTerm, statusFilter, doctorFilter, patientFilter, sortBy]);

  const formatDateDisplay = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Scheduled':
        return {
          bg: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300 border-cyan-200/60 dark:border-cyan-800/40',
          dot: 'bg-cyan-500 animate-pulse',
        };
      case 'Completed':
        return {
          bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40',
          dot: 'bg-emerald-500',
        };
      case 'Cancelled':
        return {
          bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/40',
          dot: 'bg-rose-500',
        };
      default:
        return {
          bg: 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200',
          dot: 'bg-slate-400',
        };
    }
  };

  const hasActiveFilters =
    searchTerm !== '' ||
    statusFilter !== 'All' ||
    doctorFilter !== 'All' ||
    patientFilter !== 'All';

  const clearAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setDoctorFilter('All');
    setPatientFilter('All');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Title & Main Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 text-sm">
              📅
            </span>
            Clinical Appointments & Queue
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Coordinate patient visits, physician consultations, and clinical appointment workflows.
          </p>
        </div>
        <button
          onClick={onAddAppointmentClick}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer w-full sm:w-auto"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Schedule Appointment
        </button>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div
          onClick={() => setStatusFilter('All')}
          className={`rounded-xl border p-3.5 transition-all cursor-pointer text-left ${
            statusFilter === 'All'
              ? 'border-teal-500 bg-teal-50/50 shadow-sm dark:border-teal-700 dark:bg-teal-950/30'
              : 'border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <span className="text-[11px] font-semibold text-slate-400 block">Total</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white mt-1 block">{totalCount}</span>
          <span className="text-[10px] text-slate-400">All registered</span>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'Today' ? 'All' : 'Today')}
          className={`rounded-xl border p-3.5 transition-all cursor-pointer text-left ${
            statusFilter === 'Today'
              ? 'border-amber-500 bg-amber-50/50 shadow-sm dark:border-amber-700 dark:bg-amber-950/30'
              : 'border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">Today</span>
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
          </div>
          <span className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1 block">{todayCount}</span>
          <span className="text-[10px] text-slate-400">For {formatDateDisplay(new Date())}</span>
        </div>

        <div
          onClick={() => setStatusFilter('Scheduled')}
          className={`rounded-xl border p-3.5 transition-all cursor-pointer text-left ${
            statusFilter === 'Scheduled'
              ? 'border-cyan-500 bg-cyan-50/50 shadow-sm dark:border-cyan-700 dark:bg-cyan-950/30'
              : 'border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 block">Scheduled</span>
          <span className="text-2xl font-bold text-cyan-700 dark:text-cyan-300 mt-1 block">{scheduledCount}</span>
          <span className="text-[10px] text-slate-400">Upcoming visits</span>
        </div>

        <div
          onClick={() => setStatusFilter('Completed')}
          className={`rounded-xl border p-3.5 transition-all cursor-pointer text-left ${
            statusFilter === 'Completed'
              ? 'border-emerald-500 bg-emerald-50/50 shadow-sm dark:border-emerald-700 dark:bg-emerald-950/30'
              : 'border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">Completed</span>
          <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1 block">{completedCount}</span>
          <span className="text-[10px] text-slate-400">Finished consults</span>
        </div>

        <div
          onClick={() => setStatusFilter('Cancelled')}
          className={`col-span-2 sm:col-span-1 rounded-xl border p-3.5 transition-all cursor-pointer text-left ${
            statusFilter === 'Cancelled'
              ? 'border-rose-500 bg-rose-50/50 shadow-sm dark:border-rose-700 dark:bg-rose-950/30'
              : 'border-slate-100 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 block">Cancelled</span>
          <span className="text-2xl font-bold text-rose-700 dark:text-rose-300 mt-1 block">{cancelledCount}</span>
          <span className="text-[10px] text-slate-400">Voided bookings</span>
        </div>
      </div>

      {/* Query Filter and Search Controls */}
      <div className="space-y-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search box */}
          <div className="relative lg:col-span-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.604 10.604Z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by patient, doctor, reason, time..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            />
          </div>

          {/* Doctor Filter */}
          <div>
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            >
              <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Doctors</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {d.name.startsWith('Dr.') ? d.name : `Dr. ${d.name}`} ({d.specialization})
                </option>
              ))}
            </select>
          </div>

          {/* Patient Filter */}
          <div>
            <select
              value={patientFilter}
              onChange={(e) => setPatientFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            >
              <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Patients</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {p.name} {p.disease ? `(${p.disease})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selection */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
            >
              <option value="date-asc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Date: Earliest First</option>
              <option value="date-desc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Date: Latest First</option>
              <option value="newest" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Recently Booked</option>
            </select>
          </div>
        </div>

        {/* Second Row: Status Pills, View Mode, Clear Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400 mr-1">Status:</span>
            {[
              { id: 'All', label: 'All' },
              { id: 'Today', label: '⚡ Today' },
              { id: 'Scheduled', label: 'Scheduled' },
              { id: 'Completed', label: 'Completed' },
              { id: 'Cancelled', label: 'Cancelled' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-rose-500 hover:underline ml-2 font-medium cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900/50">
            <button
              onClick={() => setViewMode('cards')}
              className={`rounded p-1.5 transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-teal-600 shadow-xs dark:bg-slate-800 dark:text-teal-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Card View"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`rounded p-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-teal-600 shadow-xs dark:bg-slate-800 dark:text-teal-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Table View"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Appointment Content: Cards or Table */}
      {processedAppointments.length === 0 ? (
        /* Empty Results State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 px-4 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 text-3xl mb-4">
            📅
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            {hasActiveFilters ? 'No Matching Appointments Found' : 'No Appointments Scheduled'}
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            {hasActiveFilters
              ? 'Try modifying your search term or status filters to view other scheduled consultations.'
              : 'Keep your clinical schedule organized. Schedule a visit for any registered patient with an available specialist.'}
          </p>
          <div className="mt-5 flex gap-2">
            {hasActiveFilters ? (
              <button
                onClick={clearAllFilters}
                className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                Reset Filters
              </button>
            ) : (
              <button
                onClick={onAddAppointmentClick}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700 shadow-md cursor-pointer"
              >
                Schedule First Appointment
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        /* Cards Grid View */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {processedAppointments.map((apt) => {
            const badge = getStatusBadge(apt.status);
            const relativeDate = getRelativeDateLabel(apt.date);

            return (
              <div
                key={apt._id}
                className="flex flex-col justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-all hover:shadow-md hover:border-teal-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                {/* Card Top: Date & Status */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    {/* Date Badge */}
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col items-center justify-center rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                          {new Date(apt.date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                          {new Date(apt.date).getDate()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {apt.time}
                          </span>
                          {relativeDate && (
                            <span
                              className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                                relativeDate === 'Today'
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                  : relativeDate === 'Tomorrow'
                                  ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {relativeDate}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(apt.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.bg}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      {apt.status}
                    </span>
                  </div>

                  {/* Patient Info Block */}
                  <div className="rounded-lg bg-teal-50/50 p-2.5 dark:bg-teal-950/20 border border-teal-100/40 dark:border-teal-900/30 mb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        Patient
                      </span>
                      {apt.patient?.phone && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          📞 {apt.patient.phone}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {apt.patient?.name || 'Unknown Patient'}
                    </p>
                    {apt.patient?.disease && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Diagnosis: <span className="font-semibold text-teal-700 dark:text-teal-300">{apt.patient.disease}</span>
                      </p>
                    )}
                  </div>

                  {/* Doctor Info Block */}
                  <div className="rounded-lg bg-indigo-50/50 p-2.5 dark:bg-indigo-950/20 border border-indigo-100/40 dark:border-indigo-900/30 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                      Attending Physician
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {apt.doctor?.name ? (apt.doctor.name.startsWith('Dr.') ? apt.doctor.name : `Dr. ${apt.doctor.name}`) : 'Unknown Doctor'}
                    </p>
                    {apt.doctor?.specialization && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Specialty: <span className="font-semibold text-indigo-700 dark:text-indigo-300">{apt.doctor.specialization}</span>
                      </p>
                    )}
                  </div>

                  {/* Reason snippet */}
                  {apt.reason && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 mb-4 line-clamp-2 italic bg-slate-50 dark:bg-slate-800/50 p-2 rounded-md">
                      "{apt.reason}"
                    </div>
                  )}
                </div>

                {/* Card Bottom Action Bar */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5">
                  {/* Status update buttons for scheduled visits */}
                  <div className="flex items-center gap-1.5">
                    {apt.status === 'Scheduled' && (
                      <>
                        {canComplete && (
                          <button
                            onClick={() => onComplete(apt._id)}
                            className="flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 transition-all cursor-pointer"
                            title="Complete consultation"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-3.5 w-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                            Done
                          </button>
                        )}
                        <button
                          onClick={() => onCancel(apt._id)}
                          className="flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 transition-all cursor-pointer"
                          title="Cancel appointment"
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </div>

                  {/* Navigation and Edit buttons */}
                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      onClick={() => onEdit(apt)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
                      title="Edit / Reschedule"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onViewDetails(apt)}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      Details
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-3 w-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Schedule</th>
                  <th scope="col" className="px-5 py-3.5">Patient</th>
                  <th scope="col" className="px-5 py-3.5">Attending Doctor</th>
                  <th scope="col" className="px-5 py-3.5">Reason / Symptoms</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {processedAppointments.map((apt) => {
                  const badge = getStatusBadge(apt.status);
                  const isToday = isTodayDate(apt.date);

                  return (
                    <tr
                      key={apt._id}
                      className="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                    >
                      {/* Schedule column */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {apt.time}
                          {isToday && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              Today
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {formatDateDisplay(apt.date)}
                        </div>
                      </td>

                      {/* Patient column */}
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {apt.patient?.name || 'Unknown Patient'}
                        </div>
                        {apt.patient?.disease && (
                          <div className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                            {apt.patient.disease}
                          </div>
                        )}
                        {apt.patient?.phone && (
                          <div className="text-[11px] text-slate-400">
                            {apt.patient.phone}
                          </div>
                        )}
                      </td>

                      {/* Doctor column */}
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {apt.doctor?.name ? (apt.doctor.name.startsWith('Dr.') ? apt.doctor.name : `Dr. ${apt.doctor.name}`) : 'Unknown Doctor'}
                        </div>
                        {apt.doctor?.specialization && (
                          <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                            {apt.doctor.specialization}
                          </div>
                        )}
                      </td>

                      {/* Reason column */}
                      <td className="px-5 py-4 max-w-xs">
                        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                          {apt.reason || '—'}
                        </p>
                      </td>

                      {/* Status column */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.bg}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                          {apt.status}
                        </span>
                      </td>

                      {/* Actions column */}
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {apt.status === 'Scheduled' && (
                            <>
                              {canComplete && (
                                <button
                                  onClick={() => onComplete(apt._id)}
                                  className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all cursor-pointer"
                                  title="Mark Completed"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4 w-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                  </svg>
                                </button>
                              )}
                              <button
                                onClick={() => onCancel(apt._id)}
                                className="rounded p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer"
                                title="Cancel"
                              >
                                ✕
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => onEdit(apt)}
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer"
                            title="Edit"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => onViewDetails(apt)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-all cursor-pointer"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
