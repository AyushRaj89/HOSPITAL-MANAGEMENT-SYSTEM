import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export default function PatientHistoryList({
  histories = [],
  patients = [],
  onAddHistoryClick,
  onViewDetails,
  onEdit,
  onDelete,
  selectedPatientFilter = null,
  onClearPatientFilter = null,
}) {
  const { isAdmin, isDoctor, isReceptionist } = useAuth();
  const canModifyHistory = isAdmin || isDoctor;
  const [searchTerm, setSearchTerm] = useState('');
  const [patientFilter, setPatientFilter] = useState(selectedPatientFilter || 'All');
  const [recordTypeFilter, setRecordTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'patient-asc'

  // Sync if selectedPatientFilter prop changes
  React.useEffect(() => {
    if (selectedPatientFilter) {
      setPatientFilter(selectedPatientFilter);
    }
  }, [selectedPatientFilter]);

  const RECORD_TYPES = [
    'All',
    'Consultation',
    'Diagnosis',
    'Prescription',
    'Lab Test',
    'Surgery / Procedure',
    'Vital Signs',
    'Discharge Summary',
    'Follow-up',
  ];

  const STATUS_LIST = ['All', 'Active', 'Under Observation', 'Resolved', 'Chronic'];

  // Identify active filtered patient object if single patient selected
  const activeFilteredPatient = useMemo(() => {
    if (patientFilter === 'All') return null;
    return patients.find((p) => p._id === patientFilter) || null;
  }, [patientFilter, patients]);

  // Filtered & sorted records
  const filteredHistories = useMemo(() => {
    let result = [...histories];

    // Filter by patient
    if (patientFilter !== 'All') {
      result = result.filter(
        (h) => (h.patient?._id || h.patient) === patientFilter
      );
    }

    // Filter by record type
    if (recordTypeFilter !== 'All') {
      result = result.filter((h) => h.recordType === recordTypeFilter);
    }

    // Filter by status
    if (statusFilter !== 'All') {
      result = result.filter((h) => h.status === statusFilter);
    }

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter((h) => {
        const patientName = h.patient?.name?.toLowerCase() || '';
        const doctorName = h.doctor?.name?.toLowerCase() || '';
        const diagnosis = h.diagnosis?.toLowerCase() || '';
        const notes = h.treatmentNotes?.toLowerCase() || '';
        const lab = h.labResults?.toLowerCase() || '';
        const symptomsMatch = Array.isArray(h.symptoms)
          ? h.symptoms.some((s) => s.toLowerCase().includes(q))
          : false;
        const medsMatch = Array.isArray(h.medications)
          ? h.medications.some((m) => m.medicineName?.toLowerCase().includes(q))
          : false;

        return (
          patientName.includes(q) ||
          doctorName.includes(q) ||
          diagnosis.includes(q) ||
          notes.includes(q) ||
          lab.includes(q) ||
          symptomsMatch ||
          medsMatch
        );
      });
    }

    // Sort order
    result.sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.recordDate || 0) - new Date(b.recordDate || 0);
      }
      if (sortBy === 'patient-asc') {
        return (a.patient?.name || '').localeCompare(b.patient?.name || '');
      }
      return new Date(b.recordDate || 0) - new Date(a.recordDate || 0);
    });

    return result;
  }, [histories, patientFilter, recordTypeFilter, statusFilter, searchTerm, sortBy]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getRecordTypeBadge = (type) => {
    switch (type) {
      case 'Consultation':
        return 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300';
      case 'Diagnosis':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300';
      case 'Prescription':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300';
      case 'Lab Test':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300';
      case 'Surgery / Procedure':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300';
      case 'Vital Signs':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300';
      case 'Discharge Summary':
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'Follow-up':
      default:
        return 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
      case 'Under Observation':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
      case 'Resolved':
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
      case 'Chronic':
        return 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300';
      default:
        return 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Actions Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>📜</span> Patient Medical History & Clinical Records
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Log, inspect, and track longitudinal diagnoses, prescriptions, vitals, and physician observations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {patientFilter !== 'All' && (
            <button
              onClick={() => {
                setPatientFilter('All');
                if (onClearPatientFilter) onClearPatientFilter();
              }}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              ✕ Clear Patient Filter
            </button>
          )}
          {canModifyHistory && (
            <button
              onClick={() => onAddHistoryClick(patientFilter !== 'All' ? patientFilter : null)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer w-full sm:w-auto"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                stroke="currentColor"
                className="h-4.5 w-4.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Log Medical Record
            </button>
          )}
        </div>
      </div>

      {/* Receptionist Read-Only Notice */}
      {isReceptionist && (
        <div className="rounded-xl border border-cyan-200 bg-cyan-50/50 px-4 py-3 text-xs font-medium text-cyan-800 dark:border-cyan-900/40 dark:bg-cyan-950/20 dark:text-cyan-300 flex items-center gap-2">
          <span>ℹ️</span>
          <span>
            <strong>Receptionist Mode:</strong> Clinical records and prescriptions are in read-only view. Logging or editing diagnoses is restricted to Doctors and Administrators.
          </span>
        </div>
      )}

      {/* Patient Specific Header Banner (when a single patient is filtered) */}
      {activeFilteredPatient && (
        <div className="rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50/70 via-cyan-50/40 to-slate-50/50 p-5 dark:border-teal-900/40 dark:bg-slate-900 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white font-bold text-lg shadow-md shadow-teal-600/20">
                {activeFilteredPatient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeFilteredPatient.name}
                  </h3>
                  <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                    {activeFilteredPatient.gender}, {activeFilteredPatient.age} yrs
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Primary Condition: <span className="font-semibold text-slate-700 dark:text-slate-300">{activeFilteredPatient.disease}</span> • Phone: {activeFilteredPatient.phone}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white px-3.5 py-2 shadow-xs border border-teal-100 dark:bg-slate-950 dark:border-slate-800 text-center">
                <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                  Total Records
                </span>
                <span className="text-base font-bold text-teal-700 dark:text-teal-400">
                  {filteredHistories.length}
                </span>
              </div>
              {canModifyHistory && (
                <button
                  onClick={() => onAddHistoryClick(activeFilteredPatient._id)}
                  className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-teal-700 transition-all cursor-pointer"
                >
                  + Add Record for {activeFilteredPatient.name.split(' ')[0]}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5 bg-white p-4 rounded-xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800">
        {/* Search */}
        <div className="relative md:col-span-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              className="h-4 w-4 text-slate-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.604 10.604Z"
              />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search diagnosis, meds, symptoms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          />
        </div>

        {/* Patient Dropdown Filter */}
        <div>
          <select
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="All">All Patients ({patients.length})</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Record Category Filter */}
        <div>
          <select
            value={recordTypeFilter}
            onChange={(e) => setRecordTypeFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            {RECORD_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'All' ? 'All Record Types' : type}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            {STATUS_LIST.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All Statuses' : st}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Filter */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="newest">Recently Logged</option>
            <option value="oldest">Oldest Records</option>
            <option value="patient-asc">Patient: A to Z</option>
          </select>
        </div>
      </div>

      {/* Medical History Timeline List */}
      {filteredHistories.length > 0 ? (
        <div className="relative border-l-2 border-teal-200 dark:border-teal-900/60 ml-4 pl-6 space-y-6">
          {filteredHistories.map((record) => {
            const hasVitals =
              record.vitals &&
              (record.vitals.bloodPressure ||
                record.vitals.heartRate ||
                record.vitals.temperature ||
                record.vitals.spO2);

            return (
              <div key={record._id} className="relative group">
                {/* Timeline node icon */}
                <div className="absolute -left-[35px] top-4 flex h-7 w-7 items-center justify-center rounded-full bg-white border-2 border-teal-500 text-teal-600 shadow-xs dark:bg-slate-900 dark:border-teal-400">
                  <span className="text-xs">
                    {record.recordType === 'Prescription'
                      ? '💊'
                      : record.recordType === 'Lab Test'
                      ? '🔬'
                      : record.recordType === 'Surgery / Procedure'
                      ? '🏥'
                      : record.recordType === 'Vital Signs'
                      ? '💓'
                      : '📋'}
                  </span>
                </div>

                {/* Card Container */}
                <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900">
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getRecordTypeBadge(
                          record.recordType
                        )}`}
                      >
                        {record.recordType}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                          record.status
                        )}`}
                      >
                        {record.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {formatDate(record.recordDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onViewDetails(record)}
                        title="View Full Clinical Details"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-400 cursor-pointer"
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
                            d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                          />
                        </svg>
                      </button>

                      {canModifyHistory && (
                        <>
                          <button
                            onClick={() => onEdit(record)}
                            title="Edit Medical Record"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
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
                                d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
                              />
                            </svg>
                          </button>

                          <button
                            onClick={() => onDelete(record._id)}
                            title="Delete Medical Record"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400 cursor-pointer"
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
                                d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                              />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Diagnosis & Doctors */}
                  <div className="mt-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {record.diagnosis}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                        👤 {record.patient?.name || 'Unknown Patient'}
                      </span>
                      {record.doctor?.name && (
                        <span>
                          • 🩺 {record.doctor.name.startsWith('Dr.') ? record.doctor.name : `Dr. ${record.doctor.name}`} ({record.doctor.specialization})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Symptoms Tags */}
                  {record.symptoms && record.symptoms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {record.symptoms.map((s, idx) => (
                        <span
                          key={idx}
                          className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-100 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Vitals Summary Pill Strip */}
                  {hasVitals && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {record.vitals.bloodPressure && (
                        <span className="rounded bg-teal-50 px-2 py-1 text-[11px] font-bold text-teal-800 dark:bg-teal-950/40 dark:text-teal-300">
                          BP: {record.vitals.bloodPressure}
                        </span>
                      )}
                      {record.vitals.heartRate && (
                        <span className="rounded bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                          Pulse: {record.vitals.heartRate} bpm
                        </span>
                      )}
                      {record.vitals.temperature && (
                        <span className="rounded bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                          Temp: {record.vitals.temperature}°F
                        </span>
                      )}
                      {record.vitals.spO2 && (
                        <span className="rounded bg-cyan-50 px-2 py-1 text-[11px] font-bold text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300">
                          SpO2: {record.vitals.spO2}%
                        </span>
                      )}
                    </div>
                  )}

                  {/* Medications Preview */}
                  {record.medications && record.medications.length > 0 && (
                    <div className="mt-3 rounded-lg bg-slate-50/70 p-2.5 dark:bg-slate-950/40">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        💊 Prescriptions ({record.medications.length}):
                      </span>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {record.medications.map((m, i) => (
                          <span
                            key={i}
                            className="rounded bg-white px-2 py-0.5 font-medium text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-300"
                          >
                            {m.medicineName} {m.dosage && `(${m.dosage})`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Treatment Excerpt */}
                  {record.treatmentNotes && (
                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {record.treatmentNotes}
                    </p>
                  )}

                  {/* Footer Bar */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                    <span className="text-[11px] text-slate-400">
                      {record.followUpDate ? `📅 Follow-up: ${formatDate(record.followUpDate)}` : ''}
                    </span>
                    <button
                      onClick={() => onViewDetails(record)}
                      className="font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 mb-3">
            📜
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200">No medical records found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchTerm || patientFilter !== 'All' || recordTypeFilter !== 'All' || statusFilter !== 'All'
              ? 'No records match your active search filters. Try clearing or expanding your selection.'
              : 'Start logging clinical encounters, diagnoses, medications, and vitals for registered hospital patients.'}
          </p>
          <button
            onClick={() => onAddHistoryClick(patientFilter !== 'All' ? patientFilter : null)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer"
          >
            + Log Medical Record
          </button>
        </div>
      )}
    </div>
  );
}
