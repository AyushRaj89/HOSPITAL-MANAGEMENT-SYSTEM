import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function StatsDashboard({ 
  patients = [], 
  doctors = [], 
  beds = [], 
  appointments = [],
  histories = [],
  onAddPatientClick, 
  onViewPatientsClick,
  onAddDoctorClick,
  onViewDoctorsClick,
  onAddBedClick,
  onViewBedsClick,
  onAddAppointmentClick,
  onViewAppointmentsClick,
  onAddHistoryClick,
  onViewHistoriesClick,
}) {
  const { isAdmin, isDoctor } = useAuth();
  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  const totalBeds = beds.length;
  const totalAppointments = appointments.length;
  const totalHistories = histories.length;

  // Helpers for appointment calculation
  const isTodayDate = (dateString) => {
    if (!dateString) return false;
    const d = new Date(dateString);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const todayAppointments = appointments.filter((a) => isTodayDate(a.date));
  const scheduledAppointments = appointments.filter((a) => a.status === 'Scheduled');
  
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

  // Get recent admissions
  const recentPatients = [...patients]
    .sort((a, b) => new Date(b.createdAt || b.updatedAt || Date.now()) - new Date(a.createdAt || a.updatedAt || Date.now()))
    .slice(0, 4);


  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-700 via-cyan-800 to-indigo-800 p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">MedFlow Unified Hospital Command</h2>
          <p className="mt-2 text-teal-100 text-sm sm:text-base">
            Unified operations center. Track active patient caseloads, schedule specialist visits, check on-duty physician availability, and allocate clinical ward beds in real-time.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={onAddAppointmentClick}
              className="flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-teal-800 shadow-md transition-all hover:bg-teal-50 cursor-pointer"
            >
              📅 Book Appointment
            </button>
            <button
              onClick={onAddPatientClick}
              className="flex items-center gap-1.5 rounded-lg bg-teal-500/80 border border-teal-400/30 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-teal-600 cursor-pointer"
            >
              ➕ Register Patient
            </button>
            {isAdmin && (
              <>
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
              </>
            )}
            {(isAdmin || isDoctor) && (
              <button
                onClick={onAddHistoryClick}
                className="flex items-center gap-1.5 rounded-lg bg-teal-500/80 border border-teal-400/30 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-teal-600 cursor-pointer"
              >
                📜 Log Medical Record
              </button>
            )}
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
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {/* Total Patients Card */}
        <div 
          onClick={onViewPatientsClick}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-teal-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Patients Registered</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400">
              👤
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalPatients}</span>
            <p className="mt-1 text-[11px] text-slate-400">Active medical profiles</p>
          </div>
        </div>

        {/* Total Doctors Card */}
        <div 
          onClick={onViewDoctorsClick}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Clinical Staff</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              🩺
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalDoctors}</span>
            <p className="mt-1 text-[11px] text-slate-400">{availableDoctors} doctors available</p>
          </div>
        </div>

        {/* Bed occupancy Card */}
        <div 
          onClick={onViewBedsClick}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-emerald-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Bed Occupancy</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              🛏️
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{occupancyRate}%</span>
            <p className="mt-1 text-[11px] text-slate-400">{vacantBeds} of {totalBeds} beds vacant</p>
          </div>
        </div>

        {/* Appointments Card */}
        <div 
          onClick={onViewAppointmentsClick}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-cyan-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Appointments</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400">
              📅
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalAppointments}</span>
            <p className="mt-1 text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold">
              {todayAppointments.length} today ({scheduledAppointments.length} scheduled)
            </p>
          </div>
        </div>

        {/* Medical History Card */}
        <div 
          onClick={onViewHistoriesClick}
          className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-teal-200 dark:border-slate-800 dark:bg-slate-900 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Medical History</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400">
              📜
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalHistories}</span>
            <p className="mt-1 text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
              {histories.filter(h => h.status === 'Active').length} active cases
            </p>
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

      {/* Row 3: Today's Appointments, Top Cases & Recent Admissions */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Today's Appointments Queue */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Today's Appointments</h3>
              <span className="rounded-full bg-amber-100 px-2 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                {todayAppointments.length}
              </span>
            </div>
            <button
              onClick={onViewAppointmentsClick}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 cursor-pointer"
            >
              View →
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {todayAppointments.length > 0 ? (
              todayAppointments.slice(0, 4).map((apt) => (
                <div key={apt._id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400 font-bold font-mono">
                      {apt.time}
                    </span>
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200">
                        {apt.patient?.name || 'Patient'}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {apt.doctor?.name ? (apt.doctor.name.startsWith('Dr.') ? apt.doctor.name : `Dr. ${apt.doctor.name}`) : 'Doctor'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      apt.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : apt.status === 'Cancelled'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300'
                    }`}
                  >
                    {apt.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-6 text-center">
                <p className="text-xs text-slate-400">No appointments today</p>
                <button
                  onClick={onAddAppointmentClick}
                  className="mt-1.5 text-xs font-bold text-teal-600 hover:underline cursor-pointer"
                >
                  + Schedule appointment
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Top Medical Cases */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Top Medical Cases</h3>
            <span className="text-xs text-slate-400">Common Diagnoses</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedDiseases.length > 0 ? (
              sortedDiseases.map(([disease, count]) => (
                <div key={disease} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{disease}</span>
                  <span className="rounded bg-cyan-50 px-2 py-0.5 text-xs font-bold text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-400">
                    {count} {count === 1 ? 'case' : 'cases'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No disease records logged</p>
            )}
          </div>
        </div>

        {/* Recent Admissions */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-left">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Registrations</h3>
            <button
              onClick={onViewPatientsClick}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 cursor-pointer"
            >
              All →
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentPatients.length > 0 ? (
              recentPatients.map(p => (
                <div key={p._id} className="flex items-center justify-between py-2 text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400 font-bold text-[10px]">
                      {p.name ? p.name.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200">{p.name}</h4>
                      <p className="text-[11px] text-slate-400">{p.disease}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No patients registered yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
