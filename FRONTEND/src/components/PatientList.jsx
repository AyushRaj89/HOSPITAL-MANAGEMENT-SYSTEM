import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export default function PatientList({ patients, onAddPatientClick, onViewDetails, onEdit, onDelete, onViewHistory }) {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'name-asc', 'name-desc', 'age-asc', 'age-desc', 'newest'

  // Filter and Sort patients list locally
  const processedPatients = useMemo(() => {
    let result = [...patients];

    // Search filter
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(p => 
        (p.name && p.name.toLowerCase().includes(query)) ||
        (p.disease && p.disease.toLowerCase().includes(query)) ||
        (p.phone && p.phone.includes(query))
      );
    }

    // Gender filter
    if (genderFilter !== 'All') {
      result = result.filter(p => p.gender === genderFilter);
    }

    // Sort mapping
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'age-asc':
          return (a.age || 0) - (b.age || 0);
        case 'age-desc':
          return (b.age || 0) - (a.age || 0);
        case 'newest':
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

    return result;
  }, [patients, searchTerm, genderFilter, sortBy]);

  const getGenderStyle = (gender) => {
    switch (gender) {
      case 'Male': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400';
      case 'Female': return 'bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-400';
      default: return 'bg-slate-50 text-slate-700 dark:bg-slate-900/50 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Add Action header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Patient Registry</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage and query patient health profiles.</p>
        </div>
        <button
          onClick={onAddPatientClick}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer w-full sm:w-auto"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Register New Patient
        </button>
      </div>

      {/* Query Filters */}
      <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800">
        {/* Search */}
        <div className="relative sm:col-span-1 md:col-span-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4 w-4 text-slate-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.604 10.604Z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by name, disease, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          />
        </div>

        {/* Gender Filter */}
        <div>
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Genders</option>
            <option value="Male" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Male</option>
            <option value="Female" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Female</option>
            <option value="Other" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Other</option>
          </select>
        </div>

        {/* Sort order */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="newest" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Recently Registered</option>
            <option value="name-asc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Name: A to Z</option>
            <option value="name-desc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Name: Z to A</option>
            <option value="age-asc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Age: Low to High</option>
            <option value="age-desc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Age: High to Low</option>
          </select>
        </div>
      </div>

      {/* Table grid */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-100 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
              <tr>
                <th scope="col" className="px-6 py-4">Patient Name</th>
                <th scope="col" className="px-6 py-4">Age / Gender</th>
                <th scope="col" className="px-6 py-4">Phone</th>
                <th scope="col" className="px-6 py-4">Medical Case</th>
                <th scope="col" className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {processedPatients.length > 0 ? (
                processedPatients.map((patient) => (
                  <tr 
                    key={patient._id} 
                    className="hover:bg-slate-50/50 transition-all dark:hover:bg-slate-950/30 group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400 font-semibold text-xs group-hover:scale-105 transition-all">
                          {patient.name ? patient.name.charAt(0).toUpperCase() : 'P'}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white block">
                            {patient.name}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">ID: {patient._id.substring(patient._id.length - 8)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-700 dark:text-slate-200 font-medium">
                          {patient.age}y
                        </span>
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getGenderStyle(patient.gender)}`}>
                          {patient.gender}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {patient.phone}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                      {patient.disease}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View details */}
                        <button
                          onClick={() => onViewDetails(patient)}
                          title="View Case details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        </button>
                        {/* Medical History */}
                        {onViewHistory && (
                          <button
                            onClick={() => onViewHistory(patient._id)}
                            title="Patient Medical History"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-cyan-600 dark:hover:bg-slate-800 dark:hover:text-cyan-400 cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                            </svg>
                          </button>
                        )}
                        {/* Edit patient */}
                        <button
                          onClick={() => onEdit(patient)}
                          title="Edit Patient details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-400 cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                          </svg>
                        </button>
                        {/* Delete patient (Admin only) */}
                        {isAdmin && (
                          <button
                            onClick={() => onDelete(patient._id)}
                            title="Delete Patient record"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400 cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-8 w-8 text-slate-300">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                      </svg>
                      <span className="font-semibold text-slate-500">No patient records found</span>
                      <span className="text-xs text-slate-400">Try adjusting your filters or search keywords</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
