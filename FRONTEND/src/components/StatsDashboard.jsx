import React from 'react';

export default function StatsDashboard({ 
  patients = [], 
  doctors = [], 
  beds = [], 
  onAddPatientClick, 
  onViewPatientsClick,
  onAddDoctorClick,
  onViewDoctorsClick,
  onAddBedClick,
  onViewBedsClick
}) {
  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  const totalBeds = beds.length;
  
  // Calculate patient gender stats
  const maleCount = patients.filter(p => p.gender === 'Male').length;
  const femaleCount = patients.filter(p => p.gender === 'Female').length;
  const otherCount = patients.filter(p => p.gender === 'Other').length;
  
  // Calculate top diseases
  const diseaseMap = {};
  patients.forEach(p => {
    if (p.disease) {
      const cleanDisease = p.disease.trim().toLowerCase();
      const capDisease = cleanDisease.charAt(0).toUpperCase() + cleanDisease.slice(1);
      diseaseMap[capDisease] = (diseaseMap[capDisease] || 0) + 1;
    }
  });
  
  const sortedDiseases = Object.entries(diseaseMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  // Calculate doctor availability stats
  const availableDoctors = doctors.filter(d => d.availability === 'Available').length;
  const busyDoctors = doctors.filter(d => d.availability === 'Busy').length;
  const onLeaveDoctors = doctors.filter(d => d.availability === 'On Leave').length;

  // Calculate bed status stats
  const vacantBeds = beds.filter(b => b.status === 'Available').length;
  const occupiedBeds = beds.filter(b => b.status === 'Occupied').length;
  const maintenanceBeds = beds.filter(b => b.status === 'Maintenance').length;
  const occupancyRate = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  // Ward distribution
  const wardMap = {};
  beds.forEach(b => {
    if (b.ward) {
      wardMap[b.ward] = (wardMap[b.ward] || 0) + 1;
    }
  });

  // Get recent admissions
  const recentPatients = [...patients]
    .sort((a, b) => new Date(b.createdAt || b.updatedAt || Date.now()) - new Date(a.createdAt || a.updatedAt || Date.now()))
    .slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-700 via-cyan-800 to-indigo-800 p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">MedFlow Clinician & Ward Dashboard</h2>
          <p className="mt-2 text-teal-100 text-sm sm:text-base">
            Unified operations center. Track active patient caseloads, check on-duty physician availability, and allocate clinical ward beds in real-time.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={onAddPatientClick}
              className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-teal-800 shadow-md transition-all hover:bg-teal-50 cursor-pointer"
            >
              ➕ Register Patient
            </button>
            <button
              onClick={onAddDoctorClick}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-500/80 border border-indigo-400/30 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-indigo-600 cursor-pointer"
            >
              ➕ Add Doctor
            </button>
            <button
              onClick={onAddBedClick}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600/80 border border-emerald-400/30 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-700 cursor-pointer"
            >
              ➕ Add Ward Bed
            </button>
          </div>
        </div>
        
        {/* Background shapes */}
        <div className="absolute right-0 bottom-0 top-0 hidden w-1/3 opacity-15 md:block">
          <svg className="h-full w-full object-cover" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="85" cy="50" r="35" fill="white" />
            <circle cx="85" cy="50" r="20" fill="teal" />
          </svg>
        </div>
      </div>

      {/* Main stats counters grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Patients Card */}
        <div 
          onClick={onViewPatientsClick}
          className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-teal-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Patients Registered</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400">
              👤
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{totalPatients}</span>
            <p className="mt-1 text-xs text-slate-400">Active medical profiles logged</p>
          </div>
        </div>

        {/* Total Doctors Card */}
        <div 
          onClick={onViewDoctorsClick}
          className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Active Clinical Staff</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              🩺
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{totalDoctors}</span>
            <p className="mt-1 text-xs text-slate-400">{availableDoctors} doctors currently Available</p>
          </div>
        </div>

        {/* Bed occupancy Card */}
        <div 
          onClick={onViewBedsClick}
          className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-emerald-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Bed Occupancy Rate</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              🛏️
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{occupancyRate}%</span>
            <p className="mt-1 text-xs text-slate-400">{vacantBeds} of {totalBeds} total beds vacant</p>
          </div>
        </div>
      </div>

      {/* Row 2: Sub-analytics charts/breakdowns */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Patient Demographics */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Patient Gender Demographics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-500"/> Male: {maleCount}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-pink-500"/> Female: {femaleCount}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-slate-400"/> Other: {otherCount}</span>
            </div>
            {/* Visual ratio bar */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div 
                style={{ width: totalPatients ? `${(maleCount / totalPatients) * 100}%` : '0%' }} 
                className="bg-blue-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalPatients ? `${(femaleCount / totalPatients) * 100}%` : '0%' }} 
                className="bg-pink-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalPatients ? `${(otherCount / totalPatients) * 100}%` : '0%' }} 
                className="bg-slate-400 transition-all duration-500" 
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Distribution of gender in admitted registry.</p>
          </div>
        </div>

        {/* Doctor Availability stats */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Doctor Availability Roster</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"/> Active: {availableDoctors}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"/> Busy: {busyDoctors}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500"/> Leave: {onLeaveDoctors}</span>
            </div>
            {/* Visual ratio bar */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div 
                style={{ width: totalDoctors ? `${(availableDoctors / totalDoctors) * 100}%` : '0%' }} 
                className="bg-emerald-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalDoctors ? `${(busyDoctors / totalDoctors) * 100}%` : '0%' }} 
                className="bg-amber-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalDoctors ? `${(onLeaveDoctors / totalDoctors) * 100}%` : '0%' }} 
                className="bg-rose-500 transition-all duration-500" 
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Physician shift status update overview.</p>
          </div>
        </div>

        {/* Bed Status distribution */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Bed Distribution & Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500"/> Vacant: {vacantBeds}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500"/> Occupied: {occupiedBeds}</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"/> Maint: {maintenanceBeds}</span>
            </div>
            {/* Visual ratio bar */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div 
                style={{ width: totalBeds ? `${(vacantBeds / totalBeds) * 100}%` : '0%' }} 
                className="bg-emerald-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalBeds ? `${(occupiedBeds / totalBeds) * 100}%` : '0%' }} 
                className="bg-rose-500 transition-all duration-500" 
              />
              <div 
                style={{ width: totalBeds ? `${(maintenanceBeds / totalBeds) * 100}%` : '0%' }} 
                className="bg-amber-500 transition-all duration-500" 
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2">Bed utilization overview across wards.</p>
          </div>
        </div>
      </div>

      {/* Admissions Log & Disease Statistics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Admissions */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Recent Registrations</h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentPatients.length > 0 ? (
              recentPatients.map(p => (
                <div key={p._id} className="flex items-center justify-between py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400 font-semibold text-xs">
                      {p.name ? p.name.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200">{p.name}</h4>
                      <p className="text-xs text-slate-400">{p.disease} • {p.gender}, {p.age} y/o</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Just now'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 py-8 text-center">No patients registered yet</p>
            )}
          </div>
        </div>

        {/* Common Cases */}
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Top Medical Cases</h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedDiseases.length > 0 ? (
              sortedDiseases.map(([disease, count]) => (
                <div key={disease} className="flex items-center justify-between py-3.5 text-sm">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{disease}</span>
                  <span className="rounded bg-cyan-50 px-2 py-0.5 text-xs font-bold text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-400">
                    {count} {count === 1 ? 'case' : 'cases'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 py-8 text-center">No disease records available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
