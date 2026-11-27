import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function PatientDetailModal({
  isOpen,
  onClose,
  patient,
  appointments = [],
  histories = [],
  onEdit,
  onDelete,
  onBookAppointment,
  onViewAppointment,
  onAddMedicalRecord,
  onViewHistoryDetail,
  onViewFullHistory,
}) {
  const { isAdmin, isDoctor } = useAuth();
  if (!isOpen || !patient) return null;

  const patientAppointments = appointments.filter(
    (a) => (a.patient?._id || a.patient) === patient._id
  );

  const patientHistories = histories.filter(
    (h) => (h.patient?._id || h.patient) === patient._id
  );

  // Extract all allergies recorded in history
  const allPatientAllergies = Array.from(
    new Set(
      patientHistories.flatMap((h) => (Array.isArray(h.allergies) ? h.allergies : []))
    )
  );

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getGenderColor = (gender) => {
    switch (gender) {
      case 'Male': return 'bg-blue-50 text-blue-700 border-blue-200/50 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800/30';
      case 'Female': return 'bg-pink-50 text-pink-700 border-pink-200/50 dark:bg-pink-950/30 dark:text-pink-400 dark:border-pink-800/30';
      default: return 'bg-slate-50 text-slate-700 border-slate-200/50 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800/50';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 animate-scale-in">
        {/* Decorative banner */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 to-cyan-600" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Profile Card Header */}
        <div className="flex items-start gap-4 mt-2">
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 text-xl font-bold">
            {patient.name ? patient.name.charAt(0).toUpperCase() : 'P'}
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
              {patient.name}
            </h3>
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getGenderColor(patient.gender)}`}>
                {patient.gender}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                {patient.age} years old
              </span>
            </div>
          </div>
        </div>

        {/* Detail Fields */}
        <div className="mt-6 border-t border-slate-100 py-4 dark:border-slate-800 space-y-4">
          {/* Case/Diagnosis */}
          <div className="rounded-xl bg-teal-50/50 p-4 dark:bg-teal-950/10 border border-teal-100/20">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-1">
              Diagnosed Disease / Case Description
            </span>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {patient.disease}
            </p>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Contact Phone
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-teal-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a20.373 20.373 0 0 1-7.147-7.147c-.155-.441.01-.928.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                </svg>
                {patient.phone}
              </span>
            </div>

            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Registered Since
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-teal-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                </svg>
                {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>

          {/* Address */}
          <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Residential Address
            </span>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {patient.address || <em className="text-slate-400 dark:text-slate-500 font-normal">No address provided</em>}
            </p>
          </div>

          {/* Allergies Alert (if recorded) */}
          {allPatientAllergies.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 dark:border-rose-900/40 dark:bg-rose-950/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5 mb-1.5">
                <span>⚠️</span> Known Allergies Alert
              </span>
              <div className="flex flex-wrap gap-1.5">
                {allPatientAllergies.map((allergy, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-rose-700 shadow-2xs dark:bg-rose-900/50 dark:text-rose-200"
                  >
                    {allergy}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Medical History Section */}
          <div className="rounded-xl border border-teal-100 bg-teal-50/30 p-4 dark:border-teal-900/40 dark:bg-teal-950/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400 flex items-center gap-1">
                📜 Medical History & Clinical Records ({patientHistories.length})
              </span>
              <div className="flex items-center gap-2">
                {onAddMedicalRecord && (isAdmin || isDoctor) && (
                  <button
                    type="button"
                    onClick={() => onAddMedicalRecord(patient._id)}
                    className="text-[11px] font-bold text-teal-700 hover:text-teal-800 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    + Log Record
                  </button>
                )}
                {patientHistories.length > 0 && onViewFullHistory && (
                  <button
                    type="button"
                    onClick={() => onViewFullHistory(patient._id)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 hover:underline cursor-pointer"
                  >
                    Full Timeline →
                  </button>
                )}
              </div>
            </div>

            {patientHistories.length > 0 ? (
              <div className="space-y-2 mt-2">
                {patientHistories.slice(0, 3).map((h) => (
                  <div
                    key={h._id}
                    onClick={() => onViewHistoryDetail && onViewHistoryDetail(h)}
                    className="flex items-center justify-between rounded-lg bg-white p-2.5 text-xs shadow-xs hover:bg-slate-50 transition-all dark:bg-slate-800 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {h.diagnosis}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(h.recordDate).toLocaleDateString()} • {h.recordType}
                        {h.doctor?.name && ` • Dr. ${h.doctor.name.replace(/^Dr\.\s*/i, '')}`}
                      </div>
                    </div>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        h.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : h.status === 'Chronic'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                      }`}
                    >
                      {h.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No clinical history records logged yet.</p>
            )}
          </div>

          {/* Appointments History Section */}
          <div className="rounded-xl border border-cyan-100 bg-cyan-50/30 p-4 dark:border-cyan-900/40 dark:bg-cyan-950/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-400 flex items-center gap-1">
                📅 Clinical Appointments ({patientAppointments.length})
              </span>
              {onBookAppointment && (
                <button
                  type="button"
                  onClick={() => onBookAppointment(patient._id)}
                  className="text-[11px] font-bold text-teal-700 hover:text-teal-800 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  + Book Appointment
                </button>
              )}
            </div>
            {patientAppointments.length > 0 ? (
              <div className="space-y-2 mt-2">
                {patientAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt._id}
                    onClick={() => onViewAppointment && onViewAppointment(apt)}
                    className="flex items-center justify-between rounded-lg bg-white p-2.5 text-xs shadow-xs hover:bg-slate-50 transition-all dark:bg-slate-800 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {apt.doctor?.name ? (apt.doctor.name.startsWith('Dr.') ? apt.doctor.name : `Dr. ${apt.doctor.name}`) : 'Doctor'} • {apt.doctor?.specialization}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(apt.date).toLocaleDateString()} at {apt.time}
                      </div>
                    </div>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        apt.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : apt.status === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No appointments on file for this patient.</p>
            )}
          </div>

          {/* Activity Log / Metadata */}
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Date Created:</span>
              <span className="font-mono">{formatDate(patient.createdAt)}</span>
            </div>
            {patient.updatedAt && patient.updatedAt !== patient.createdAt && (
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span className="font-mono">{formatDate(patient.updatedAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800 mt-6">
          <div>
            {isAdmin && (
              <button
                onClick={() => onDelete(patient._id)}
                className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/20 px-3.5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all dark:border-rose-950/40 dark:bg-rose-950/10 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
                Delete Record
              </button>
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => onEdit(patient)}
              className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
              </svg>
              Edit Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
