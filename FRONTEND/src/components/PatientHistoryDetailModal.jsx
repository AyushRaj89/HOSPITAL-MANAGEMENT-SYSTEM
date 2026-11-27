import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function PatientHistoryDetailModal({
  isOpen,
  onClose,
  history,
  onEdit,
  onDelete,
}) {
  const { isAdmin, isDoctor } = useAuth();
  const canModify = isAdmin || isDoctor;
  if (!isOpen || !history) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRecordTypeBadge = (type) => {
    switch (type) {
      case 'Consultation':
        return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/40';
      case 'Diagnosis':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/40';
      case 'Prescription':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/40';
      case 'Lab Test':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40';
      case 'Surgery / Procedure':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/40';
      case 'Vital Signs':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40';
      case 'Discharge Summary':
        return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      case 'Follow-up':
      default:
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800/40';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300';
      case 'Under Observation':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';
      case 'Resolved':
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'Chronic':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300';
      default:
        return 'bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const hasVitals =
    history.vitals &&
    (history.vitals.bloodPressure ||
      history.vitals.heartRate ||
      history.vitals.temperature ||
      history.vitals.spO2 ||
      history.vitals.respiratoryRate ||
      history.vitals.weight ||
      history.vitals.height);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-slate-900 animate-scale-in max-h-[90vh] flex flex-col">
        {/* Top Decorative Stripe */}
        <div className="h-2 w-full bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-600" />

        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-6 dark:border-slate-800 flex-shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRecordTypeBadge(
                  history.recordType
                )}`}
              >
                {history.recordType}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                  history.status
                )}`}
              >
                {history.status}
              </span>
              <span className="text-xs font-medium text-slate-400">
                • {formatDate(history.recordDate)}
              </span>
            </div>
            <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {history.diagnosis}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              stroke="currentColor"
              className="h-5 w-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {/* Patient & Doctor Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Patient card */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Patient Profile
              </span>
              <h4 className="font-bold text-slate-900 dark:text-white">
                {history.patient?.name || 'Unknown Patient'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {history.patient?.age ? `${history.patient.age} yrs` : ''} •{' '}
                {history.patient?.gender || 'N/A'} • {history.patient?.phone || 'No phone'}
              </p>
              {history.patient?.disease && (
                <p className="text-xs text-teal-700 dark:text-teal-400 mt-1 font-medium">
                  Primary Condition: {history.patient.disease}
                </p>
              )}
            </div>

            {/* Doctor card */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Attending Physician
              </span>
              <h4 className="font-bold text-slate-900 dark:text-white">
                {history.doctor?.name
                  ? history.doctor.name.startsWith('Dr.')
                    ? history.doctor.name
                    : `Dr. ${history.doctor.name}`
                  : 'Physician Unassigned / External'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {history.doctor?.specialization || 'Clinical Generalist'} •{' '}
                {history.doctor?.qualification || 'Medical Staff'}
              </p>
              {history.doctor?.phone && (
                <p className="text-xs text-indigo-700 dark:text-indigo-400 mt-1 font-medium">
                  Phone: {history.doctor.phone}
                </p>
              )}
            </div>
          </div>

          {/* Known Allergies Alert (if present) */}
          {history.allergies && history.allergies.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900/40 dark:bg-rose-950/20">
              <div className="flex items-center gap-2">
                <span className="text-rose-600 dark:text-rose-400">⚠️</span>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                  Patient Allergies Alert
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {history.allergies.map((allergy, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-white px-2.5 py-1 text-xs font-bold text-rose-700 shadow-xs dark:bg-rose-900/50 dark:text-rose-200"
                  >
                    {allergy}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Reported Symptoms */}
          {history.symptoms && history.symptoms.length > 0 && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Reported Symptoms
              </span>
              <div className="flex flex-wrap gap-1.5">
                {history.symptoms.map((symptom, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 border border-teal-100 dark:bg-teal-950/30 dark:text-teal-300 dark:border-teal-900/40"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Physiological Vitals */}
          {hasVitals && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Clinical Vitals Recorded
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {history.vitals.bloodPressure && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Blood Pressure
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.bloodPressure}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">mmHg</span>
                  </div>
                )}
                {history.vitals.heartRate && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Pulse Rate
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.heartRate}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">BPM</span>
                  </div>
                )}
                {history.vitals.temperature && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Body Temp
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.temperature}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">°F</span>
                  </div>
                )}
                {history.vitals.spO2 && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Oxygen SpO2
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.spO2}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">%</span>
                  </div>
                )}
                {history.vitals.respiratoryRate && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Resp Rate
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.respiratoryRate}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">/min</span>
                  </div>
                )}
                {history.vitals.weight && (
                  <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950">
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Body Weight
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {history.vitals.weight}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">kg</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Medications / Prescriptions Table */}
          {history.medications && history.medications.length > 0 && (
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Prescribed Medications ({history.medications.length})
              </span>
              <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2.5">Medicine</th>
                      <th className="px-3 py-2.5">Dosage</th>
                      <th className="px-3 py-2.5">Frequency</th>
                      <th className="px-3 py-2.5">Duration</th>
                      <th className="px-3 py-2.5">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {history.medications.map((med, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                        <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                          {med.medicineName}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                          {med.dosage || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                          {med.frequency || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                          {med.duration || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400 italic">
                          {med.instructions || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Treatment Notes */}
          {history.treatmentNotes && (
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Clinical Treatment & Observation Notes
              </span>
              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {history.treatmentNotes}
              </p>
            </div>
          )}

          {/* Lab Test Results */}
          {history.labResults && (
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/30 p-4 dark:border-cyan-900/30 dark:bg-cyan-950/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300 block mb-1">
                Diagnostic & Lab Findings
              </span>
              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {history.labResults}
              </p>
            </div>
          )}

          {/* Follow-up reminder banner */}
          {history.followUpDate && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-900/30 dark:bg-indigo-950/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-indigo-600 dark:text-indigo-400">📅</span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 block">
                    Next Follow-up Consultation
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(history.followUpDate)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 p-6 dark:border-slate-800 flex-shrink-0">
          <div className="flex gap-2">
            {canModify && (
              <button
                onClick={() => onDelete(history._id)}
                className="rounded-lg border border-rose-200 bg-rose-50/30 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all dark:border-rose-950/40 dark:bg-rose-950/20 cursor-pointer"
              >
                Delete Record
              </button>
            )}
            <button
              onClick={handlePrint}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
            >
              🖨️ Print Summary
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            {canModify && (
              <button
                onClick={() => onEdit(history)}
                className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 shadow-md transition-all cursor-pointer"
              >
                Edit Record
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
