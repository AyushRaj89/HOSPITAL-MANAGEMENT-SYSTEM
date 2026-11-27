import React, { useState, useEffect } from 'react';

export default function BedDetailModal({ isOpen, onClose, bed, patients, doctors, onEdit, onDelete, onAssign }) {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    if (bed) {
      setSelectedPatientId(bed.patient?._id || '');
      setSelectedDoctorId(bed.doctor?._id || '');
    }
  }, [bed, isOpen]);

  if (!isOpen || !bed) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/30';
      case 'Occupied': return 'bg-rose-50 text-rose-700 border-rose-200/50 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800/30';
      case 'Maintenance': return 'bg-amber-50 text-amber-700 border-amber-200/50 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/30';
      default: return 'bg-slate-50 text-slate-700 border-slate-200/50 dark:bg-slate-900/50 dark:text-slate-400 dark:border-slate-800/50';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'ICU': return 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300';
      case 'Emergency': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300';
      case 'Deluxe': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';
      default: return 'bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300';
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      alert('Please select a patient to assign.');
      return;
    }
    setIsAssigning(true);
    try {
      await onAssign(bed._id, selectedPatientId, selectedDoctorId);
    } catch (err) {
      console.error(err);
      alert('Failed to assign bed.');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleDischarge = async () => {
    const confirmed = window.confirm('Are you sure you want to discharge the patient and free this bed?');
    if (!confirmed) return;

    setIsAssigning(true);
    try {
      await onAssign(bed._id, null, null);
      setSelectedPatientId('');
      setSelectedDoctorId('');
    } catch (err) {
      console.error(err);
      alert('Failed to discharge patient.');
    } finally {
      setIsAssigning(false);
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
      <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 animate-scale-in max-h-[90vh] flex flex-col">
        {/* Decorative banner */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 to-indigo-600" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 mt-2 flex-shrink-0">
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-lg font-bold border border-slate-100 dark:border-slate-700">
            🛏️
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
              Bed: {bed.bedNumber}
            </h3>
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(bed.status)}`}>
                {bed.status}
              </span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getTypeColor(bed.type)}`}>
                {bed.type} Type
              </span>
            </div>
          </div>
        </div>

        {/* Content Container (Scrollable) */}
        <div className="mt-6 border-t border-slate-100 py-4 dark:border-slate-800 space-y-4 overflow-y-auto pr-1 flex-grow">
          {/* Bed Details Spec */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Hospital Ward / Wing
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                🏢 {bed.ward}
              </span>
            </div>
            
            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Bed ID
              </span>
              <span className="text-xs font-semibold text-slate-500 font-mono">
                {bed._id}
              </span>
            </div>
          </div>

          {/* Notes */}
          {bed.notes && (
            <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Equipment & Facility Notes
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {bed.notes}
              </p>
            </div>
          )}

          {/* Bed allocation section */}
          {bed.status === 'Occupied' ? (
            /* Occupied view */
            <div className="rounded-xl border border-rose-100 bg-rose-50/20 p-4 dark:border-rose-950/40 dark:bg-rose-950/10 space-y-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400">
                Current Allocation Details
              </span>

              <div className="grid gap-3 sm:grid-cols-2">
                {/* Patient details */}
                <div className="p-3 bg-white rounded-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Admitted Patient</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm block">
                    👤 {bed.patient?.name || 'Unknown Patient'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Case: {bed.patient?.disease || 'N/A'}
                  </span>
                </div>

                {/* Attending Doctor details */}
                <div className="p-3 bg-white rounded-lg border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">Attending Doctor</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm block">
                    🩺 {bed.doctor?.name || 'No Doctor Assigned'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {bed.doctor?.specialization || 'General Practitioner'}
                  </span>
                </div>
              </div>

              {/* Discharge button */}
              <button
                type="button"
                onClick={handleDischarge}
                disabled={isAssigning}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 py-2 text-sm font-semibold text-white shadow-md hover:bg-rose-700 transition-all cursor-pointer disabled:opacity-50"
              >
                {isAssigning ? (
                  <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <span>🔓 Discharge Patient & Free Bed</span>
                )}
              </button>
            </div>
          ) : bed.status === 'Maintenance' ? (
            /* Maintenance view */
            <div className="rounded-xl border border-amber-100 bg-amber-50/20 p-4 dark:border-amber-950/30 dark:bg-amber-950/10 text-center">
              <span className="block text-xl mb-1">🛠️</span>
              <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400">Bed Under Maintenance</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                This bed cannot be allocated because it is currently undergoing sanitization or technical maintenance. Edit the bed specifications above to change its availability status.
              </p>
            </div>
          ) : (
            /* Available for Assignment */
            <form onSubmit={handleAssignSubmit} className="rounded-xl border border-teal-100 bg-teal-50/10 p-4 dark:border-teal-950/40 dark:bg-teal-950/5 space-y-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400">
                Quick Bed Allocation Form
              </span>

              {/* Patient select */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Select Patient to Allocate *
                </label>
                <select
                  required
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                >
                  <option value="" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">{p.name} ({p.disease})</option>
                  ))}
                </select>
              </div>

              {/* Doctor select */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Assign Attending Doctor
                </label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                >
                  <option value="" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">-- Choose Doctor (Optional) --</option>
                  {doctors.map(d => (
                    <option key={d._id} value={d._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                      {d.name} • {d.specialization} ({d.availability})
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit assign button */}
              <button
                type="submit"
                disabled={isAssigning}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer disabled:opacity-50"
              >
                {isAssigning ? (
                  <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <span>🔒 Assign Patient to Bed</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800 mt-6 flex-shrink-0">
          <button
            onClick={() => onDelete(bed._id)}
            disabled={bed.status === 'Occupied'}
            title={bed.status === 'Occupied' ? 'Cannot delete occupied bed' : 'Delete bed specification record'}
            className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/20 px-3.5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all dark:border-rose-950/40 dark:bg-rose-950/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
            Remove Bed
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => onEdit(bed)}
              className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
              </svg>
              Edit Specs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
