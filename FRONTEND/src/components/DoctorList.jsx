import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export default function DoctorList({ doctors, onAddDoctorClick, onViewDetails, onEdit, onDelete, _onUpdateAvailability }) {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'name-asc', 'name-desc', 'experience-desc', 'experience-asc', 'newest'

  // Filter and Sort doctors list locally
  const processedDoctors = useMemo(() => {
    let result = [...doctors];

    // Search filter
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(d => 
        (d.name && d.name.toLowerCase().includes(query)) ||
        (d.specialization && d.specialization.toLowerCase().includes(query)) ||
        (d.qualification && d.qualification.toLowerCase().includes(query)) ||
        (d.email && d.email.toLowerCase().includes(query)) ||
        (d.phone && d.phone.includes(query))
      );
    }

    // Availability filter
    if (availabilityFilter !== 'All') {
      result = result.filter(d => d.availability === availabilityFilter);
    }

    // Sort mapping
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'experience-desc':
          return (b.experience || 0) - (a.experience || 0);
        case 'experience-asc':
          return (a.experience || 0) - (b.experience || 0);
        case 'newest':
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

    return result;
  }, [doctors, searchTerm, availabilityFilter, sortBy]);

  const getAvailabilityBadgeStyle = (availability) => {
    switch (availability) {
      case 'Available': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'Busy': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      case 'On Leave': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      default: return 'bg-slate-50 text-slate-700 dark:bg-slate-900/50 dark:text-slate-400';
    }
  };

  const getAvailabilityDotStyle = (availability) => {
    switch (availability) {
      case 'Available': return 'bg-emerald-500';
      case 'Busy': return 'bg-amber-500';
      case 'On Leave': return 'bg-rose-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Add Action header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Doctor Directory</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage hospital clinical staff, specialities, and status.</p>
        </div>
        {isAdmin && (
          <button
            onClick={onAddDoctorClick}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-700 transition-all cursor-pointer w-full sm:w-auto"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Register New Doctor
          </button>
        )}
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
            placeholder="Search by name, specialty, credential..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          />
        </div>

        {/* Availability Filter */}
        <div>
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Statuses</option>
            <option value="Available" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Available</option>
            <option value="Busy" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Busy</option>
            <option value="On Leave" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">On Leave</option>
          </select>
        </div>

        {/* Sort order */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="newest" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Recently Registered</option>
            <option value="name-asc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Name: A to Z</option>
            <option value="name-desc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Name: Z to A</option>
            <option value="experience-desc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Experience: High to Low</option>
            <option value="experience-asc" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Experience: Low to High</option>
          </select>
        </div>
      </div>

      {/* Table grid */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-100 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
              <tr>
                <th scope="col" className="px-6 py-4">Doctor Name</th>
                <th scope="col" className="px-6 py-4">Specialization</th>
                <th scope="col" className="px-6 py-4">Experience</th>
                <th scope="col" className="px-6 py-4">Status</th>
                <th scope="col" className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {processedDoctors.length > 0 ? (
                processedDoctors.map((doctor) => (
                  <tr 
                    key={doctor._id} 
                    className="hover:bg-slate-50/50 transition-all dark:hover:bg-slate-950/30 group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 font-semibold text-xs group-hover:scale-105 transition-all">
                          {doctor.name ? doctor.name.replace('Dr. ', '').charAt(0).toUpperCase() : 'D'}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white block">
                            {doctor.name}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            {doctor.qualification}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {doctor.specialization}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {doctor.experience} Years
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${getAvailabilityBadgeStyle(doctor.availability)}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${getAvailabilityDotStyle(doctor.availability)}`} />
                        {doctor.availability}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View details */}
                        <button
                          onClick={() => onViewDetails(doctor)}
                          title="View Doctor Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                          </svg>
                        </button>
                        {/* Edit doctor (Admin only) */}
                        {isAdmin && (
                          <button
                            onClick={() => onEdit(doctor)}
                            title="Edit Doctor Details"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                            </svg>
                          </button>
                        )}
                        {/* Delete doctor (Admin only) */}
                        {isAdmin && (
                          <button
                            onClick={() => onDelete(doctor._id)}
                            title="Delete Doctor Record"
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
                      <span className="font-semibold text-slate-500">No doctor records found</span>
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
