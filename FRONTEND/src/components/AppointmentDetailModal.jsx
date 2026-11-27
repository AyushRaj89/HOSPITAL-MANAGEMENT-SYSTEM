import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function AppointmentDetailModal({
  isOpen,
  onClose,
  appointment,
  onEdit,
  onCancel,
  onComplete,
}) {
  const { isAdmin, isDoctor } = useAuth();
  if (!isOpen || !appointment) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTimestamp = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Scheduled':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-400 dark:border-cyan-800/40';
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800/50';
    }
  };

  const isToday = (dateString) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const isPast = (dateString) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-xl transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 animate-scale-in">
        {/* Decorative banner */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header Details */}
        <div className="flex items-start gap-4 mt-2">
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 text-2xl shadow-sm">
            📅
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${getStatusColor(appointment.status)}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${
                  appointment.status === 'Completed'
                    ? 'bg-emerald-500'
                    : appointment.status === 'Cancelled'
                    ? 'bg-rose-500'
                    : 'bg-cyan-500 animate-pulse'
                }`} />
                {appointment.status}
              </span>
              {isToday(appointment.date) && (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200/50">
                  ⚡ Today
                </span>
              )}
              {isPast(appointment.date) && appointment.status === 'Scheduled' && (
                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200/50">
                  Overdue
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
              {formatDate(appointment.date)}
            </h3>
            <p className="text-sm font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              Scheduled Time: {appointment.time}
            </p>
          </div>
        </div>

        {/* Content sections */}
        <div className="mt-6 border-t border-slate-100 py-4 dark:border-slate-800 space-y-4">
          
          {/* Patient and Doctor Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Patient Card */}
            <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-4 dark:border-teal-900/40 dark:bg-teal-950/10">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2 flex items-center gap-1">
                <span>👤</span> Patient Information
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {appointment.patient?.name || 'Patient record unavailable'}
              </p>
              {appointment.patient?.disease && (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Diagnosis: <span className="font-semibold text-teal-700 dark:text-teal-400">{appointment.patient.disease}</span>
                </p>
              )}
              {appointment.patient?.phone && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  📞 {appointment.patient.phone}
                </p>
              )}
            </div>

            {/* Doctor Card */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/10">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 mb-2 flex items-center gap-1">
                <span>🩺</span> Attending Physician
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {appointment.doctor?.name ? (appointment.doctor.name.startsWith('Dr.') ? appointment.doctor.name : `Dr. ${appointment.doctor.name}`) : 'Doctor record unavailable'}
              </p>
              {appointment.doctor?.specialization && (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Specialty: <span className="font-semibold text-indigo-700 dark:text-indigo-400">{appointment.doctor.specialization}</span>
                </p>
              )}
              {appointment.doctor?.phone && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  📞 {appointment.doctor.phone}
                </p>
              )}
            </div>
          </div>

          {/* Reason for Consultation */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Reason for Visit / Clinical Notes
            </span>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {appointment.reason || 'No clinical reason provided for this appointment.'}
            </p>
          </div>

          {/* Meta timestamps */}
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
            <span>Created: {formatTimestamp(appointment.createdAt)}</span>
            {appointment.updatedAt && (
              <span>Last updated: {formatTimestamp(appointment.updatedAt)}</span>
            )}
          </div>
        </div>

        {/* Action Controls Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          {/* Quick status transition actions */}
          <div className="flex items-center gap-2">
            {appointment.status === 'Scheduled' && (
              <>
                {(isAdmin || isDoctor) && (
                  <button
                    type="button"
                    onClick={() => onComplete(appointment._id)}
                    className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-all cursor-pointer"
                    title="Mark this appointment as Completed"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-3.5 w-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    Mark Completed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onCancel(appointment._id)}
                  className="flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 transition-all cursor-pointer"
                  title="Cancel this appointment"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-3.5 w-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </button>
              </>
            )}
          </div>

          {/* Edit & Close buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(appointment)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
              </svg>
              Edit / Reschedule
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
