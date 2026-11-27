import React, { useState } from 'react';

export default function DoctorDetailModal({
  isOpen,
  onClose,
  doctor,
  appointments = [],
  onEdit,
  onDelete,
  onUpdateAvailability,
  onBookAppointment,
  onViewAppointment,
}) {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!isOpen || !doctor) return null;

  const doctorAppointments = appointments.filter(
    (a) => (a.doctor?._id || a.doctor) === doctor._id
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

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case 'Available': return 'bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/30';
      case 'Busy': return 'bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/30';
      case 'On Leave': return 'bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800/30';
      default: return 'bg-slate-50 text-slate-700 border-slate-200/50 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800/50';
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setIsUpdatingStatus(true);
    try {
      await onUpdateAvailability(doctor._id, newStatus);
    } catch (err) {
      console.error(err);
      alert('Failed to update availability status.');
    } finally {
      setIsUpdatingStatus(false);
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
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-indigo-500 to-blue-600" />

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
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 text-xl font-bold">
            {doctor.name ? doctor.name.replace('Dr. ', '').charAt(0).toUpperCase() : 'D'}
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
              {doctor.name}
            </h3>
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getAvailabilityColor(doctor.availability)}`}>
                {doctor.availability}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                {doctor.experience} Years Experience
              </span>
            </div>
          </div>
        </div>

        {/* Detail Fields */}
        <div className="mt-6 border-t border-slate-100 py-4 dark:border-slate-800 space-y-4">
          
          {/* Specialization & Qualification */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-indigo-50/50 p-4 dark:bg-indigo-950/10 border border-indigo-100/20">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 mb-1">
                Specialization
              </span>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {doctor.specialization}
              </p>
            </div>
            
            <div className="rounded-xl bg-blue-50/50 p-4 dark:bg-blue-950/10 border border-blue-100/20">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 mb-1">
                Qualification
              </span>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {doctor.qualification}
              </p>
            </div>
          </div>

          {/* Quick Availability Switcher */}
          <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                Set Current Status
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Updates clinic schedule instantly</span>
            </div>
            <div className="relative">
              {isUpdatingStatus && (
                <div className="absolute -left-6 top-1.5">
                  <svg className="h-4 w-4 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
              )}
              <select
                value={doctor.availability}
                onChange={handleStatusChange}
                disabled={isUpdatingStatus}
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <option value="Available" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Available</option>
                <option value="Busy" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Busy</option>
                <option value="On Leave" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">On Leave</option>
              </select>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Contact Phone
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-indigo-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.387a20.373 20.373 0 0 1-7.147-7.147c-.155-.441.01-.928.387-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                </svg>
                {doctor.phone}
              </span>
            </div>

            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Email Address
              </span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 break-all">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-indigo-600 flex-shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                </svg>
                {doctor.email}
              </span>
            </div>
          </div>

          {/* Address */}
          <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Clinic/Office Location
            </span>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {doctor.address || <em className="text-slate-400 dark:text-slate-500 font-normal">No address recorded</em>}
            </p>
          </div>

          {/* Scheduled Consultations */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-400 flex items-center gap-1">
                📅 Scheduled Consultations ({doctorAppointments.length})
              </span>
              {onBookAppointment && (
                <button
                  type="button"
                  onClick={() => onBookAppointment(null, doctor._id)}
                  className="text-[11px] font-bold text-indigo-700 hover:text-indigo-800 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  + Book for Doctor
                </button>
              )}
            </div>
            {doctorAppointments.length > 0 ? (
              <div className="space-y-2 mt-2">
                {doctorAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt._id}
                    onClick={() => onViewAppointment && onViewAppointment(apt)}
                    className="flex items-center justify-between rounded-lg bg-white p-2.5 text-xs shadow-xs hover:bg-slate-50 transition-all dark:bg-slate-800 dark:hover:bg-slate-700/60 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {apt.patient?.name || 'Patient'} {apt.patient?.disease ? `(${apt.patient.disease})` : ''}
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
              <p className="text-xs text-slate-400 italic">No appointments on roster for this doctor.</p>
            )}
          </div>

          {/* Metadata */}
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Record Created:</span>
              <span className="font-mono">{formatDate(doctor.createdAt)}</span>
            </div>
            {doctor.updatedAt && doctor.updatedAt !== doctor.createdAt && (
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span className="font-mono">{formatDate(doctor.updatedAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800 mt-6">
          <button
            onClick={() => onDelete(doctor._id)}
            className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/20 px-3.5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all dark:border-rose-950/40 dark:bg-rose-950/10 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            Delete Profile
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => onEdit(doctor)}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-all cursor-pointer"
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
