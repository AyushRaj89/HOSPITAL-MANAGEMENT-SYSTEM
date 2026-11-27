import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

export default function BedList({ beds, onAddBedClick, onViewDetails, onEdit, onDelete }) {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Filter beds locally
  const processedBeds = useMemo(() => {
    let result = [...beds];

    // Search filter
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(b => 
        (b.bedNumber && b.bedNumber.toLowerCase().includes(query)) ||
        (b.ward && b.ward.toLowerCase().includes(query)) ||
        (b.notes && b.notes.toLowerCase().includes(query)) ||
        (b.patient?.name && b.patient.name.toLowerCase().includes(query)) ||
        (b.doctor?.name && b.doctor.name.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (statusFilter !== 'All') {
      result = result.filter(b => b.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'All') {
      result = result.filter(b => b.type === typeFilter);
    }

    // Sort by Bed Number alphabetically/numerically
    result.sort((a, b) => (a.bedNumber || '').localeCompare(b.bedNumber || '', undefined, { numeric: true, sensitivity: 'base' }));

    return result;
  }, [beds, searchTerm, statusFilter, typeFilter]);

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Available': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'Occupied': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      case 'Maintenance': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      default: return 'bg-slate-50 text-slate-700 dark:bg-slate-900/50 dark:text-slate-400';
    }
  };

  const getStatusCardStyle = (status) => {
    switch (status) {
      case 'Available': return 'border-emerald-200 bg-emerald-50/10 hover:bg-emerald-50/20 dark:border-emerald-900/40 dark:bg-emerald-950/5 dark:hover:bg-emerald-950/10';
      case 'Occupied': return 'border-rose-200 bg-rose-50/10 hover:bg-rose-50/20 dark:border-rose-900/40 dark:bg-rose-950/5 dark:hover:bg-rose-950/10';
      case 'Maintenance': return 'border-amber-200 bg-amber-50/10 hover:bg-amber-50/20 dark:border-amber-900/40 dark:bg-amber-950/5 dark:hover:bg-amber-950/10';
      default: return 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900';
    }
  };

  const getStatusDotStyle = (status) => {
    switch (status) {
      case 'Available': return 'bg-emerald-500';
      case 'Occupied': return 'bg-rose-500';
      case 'Maintenance': return 'bg-amber-500';
      default: return 'bg-slate-400';
    }
  };

  const getTypeBadgeStyle = (type) => {
    switch (type) {
      case 'ICU': return 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400';
      case 'Emergency': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400';
      case 'Deluxe': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400';
      default: return 'bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title & Add Action header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hospital Bed Registry</h2>
          <p className="text-xs text-slate-400 mt-0.5">Allocate ward space, monitor room occupancy, and assign clinician support.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {/* View Toggle */}
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900/50">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white shadow-sm dark:bg-slate-800 text-teal-600 dark:text-teal-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Grid Visual Map"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white shadow-sm dark:bg-slate-800 text-teal-600 dark:text-teal-400'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Table view"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 17.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
            </button>
          </div>
          
          {isAdmin && (
            <button
              onClick={onAddBedClick}
              className="flex flex-grow sm:flex-grow-0 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-4.5 w-4.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add New Bed
            </button>
          )}
        </div>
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
            placeholder="Search by bed number, ward, notes, patient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3.5 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          />
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Statuses</option>
            <option value="Available" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Available</option>
            <option value="Occupied" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Occupied</option>
            <option value="Maintenance" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Maintenance</option>
          </select>
        </div>

        {/* Type Filter */}
        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 px-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-white"
          >
            <option value="All" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">All Bed Types</option>
            <option value="General" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">General</option>
            <option value="ICU" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">ICU</option>
            <option value="Deluxe" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Deluxe</option>
            <option value="Emergency" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Emergency</option>
          </select>
        </div>
      </div>

      {viewMode === 'grid' ? (
        /* Visual Ward Grid Mode */
        processedBeds.length > 0 ? (
          <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {processedBeds.map((bed) => (
              <div
                key={bed._id}
                onClick={() => onViewDetails(bed)}
                className={`relative flex flex-col justify-between rounded-xl border p-4.5 shadow-sm transition-all hover:shadow-md cursor-pointer group text-left ${getStatusCardStyle(
                  bed.status
                )}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-400 font-mono">{bed.ward}</span>
                    <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-bold ${getTypeBadgeStyle(bed.type)}`}>
                      {bed.type}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 dark:text-white group-hover:scale-[1.02] transition-transform">
                    🛏️ {bed.bedNumber}
                  </h3>
                </div>

                <div className="mt-6 border-t border-slate-200/50 dark:border-slate-800/50 pt-2 space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className={`h-2 w-2 rounded-full ${getStatusDotStyle(bed.status)}`} />
                    {bed.status}
                  </div>

                  {bed.status === 'Occupied' && bed.patient && (
                    <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">
                      👤 {bed.patient.name}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-100 bg-white py-16 text-center text-slate-400 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col items-center justify-center space-y-2">
              <span className="text-2xl">🛏️</span>
              <span className="font-semibold text-slate-500">No beds found matching filters</span>
              <span className="text-xs text-slate-400">Try adjusting your filters or search keywords</span>
            </div>
          </div>
        )
      ) : (
        /* List Table Mode */
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-100 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
                <tr>
                  <th scope="col" className="px-6 py-4">Bed Number</th>
                  <th scope="col" className="px-6 py-4">Ward</th>
                  <th scope="col" className="px-6 py-4">Type</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4">Current Allocation</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {processedBeds.length > 0 ? (
                  processedBeds.map((bed) => (
                    <tr 
                      key={bed._id} 
                      className="hover:bg-slate-50/50 transition-all dark:hover:bg-slate-950/30 group"
                    >
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        🛏️ {bed.bedNumber}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                        {bed.ward}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getTypeBadgeStyle(bed.type)}`}>
                          {bed.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(bed.status)}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${getStatusDotStyle(bed.status)}`} />
                          {bed.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {bed.status === 'Occupied' ? (
                          <div className="flex flex-col gap-0.5">
                            <span>👤 Pt: {bed.patient?.name || 'Unknown'}</span>
                            {bed.doctor && <span className="text-[10px] text-slate-400">Attending: {bed.doctor.name}</span>}
                          </div>
                        ) : bed.status === 'Maintenance' ? (
                          <span className="text-slate-400 font-normal italic">Unavailable</span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">Vacant</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onViewDetails(bed)}
                            title="View Allocation / Specs"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            </svg>
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => onEdit(bed)}
                                title="Edit Bed specs"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-400 cursor-pointer"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.83 18.29a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                </svg>
                              </button>
                              <button
                                onClick={() => onDelete(bed._id)}
                                disabled={bed.status === 'Occupied'}
                                title={bed.status === 'Occupied' ? 'Cannot delete occupied bed' : 'Remove Bed'}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400 cursor-pointer disabled:opacity-40 disabled:hover:text-slate-400 disabled:cursor-not-allowed"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                </svg>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <span className="text-2xl">🛏️</span>
                        <span className="font-semibold text-slate-500">No bed records found</span>
                        <span className="text-xs text-slate-400">Try adjusting your filters or search keywords</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
