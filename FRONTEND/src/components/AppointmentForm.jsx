import React, { useState, useEffect } from 'react';

export default function AppointmentForm({
  isOpen,
  onClose,
  onSubmit,
  appointment,
  patients = [],
  doctors = [],
  prefillPatientId = null,
  prefillDoctorId = null,
}) {
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    date: '',
    time: '',
    reason: '',
    status: 'Scheduled',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to get formatted local date (YYYY-MM-DD)
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getFutureDateString = (daysAhead = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  useEffect(() => {
    if (appointment) {
      // Editing existing appointment
      const formattedDate = appointment.date
        ? new Date(appointment.date).toISOString().split('T')[0]
        : '';

      setFormData({
        patient: appointment.patient?._id || appointment.patient || '',
        doctor: appointment.doctor?._id || appointment.doctor || '',
        date: formattedDate,
        time: appointment.time || '',
        reason: appointment.reason || '',
        status: appointment.status || 'Scheduled',
      });
      setErrors({});
    } else {
      // New appointment
      setFormData({
        patient: prefillPatientId || (patients.length > 0 ? patients[0]._id : ''),
        doctor: prefillDoctorId || (doctors.length > 0 ? doctors[0]._id : ''),
        date: getTodayString(),
        time: '10:00 AM',
        reason: '',
        status: 'Scheduled',
      });
      setErrors({});
    }
  }, [appointment, isOpen, prefillPatientId, prefillDoctorId, patients, doctors]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const setQuickDate = (dateStr) => {
    setFormData((prev) => ({ ...prev, date: dateStr }));
    if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
  };

  const setQuickTime = (timeStr) => {
    setFormData((prev) => ({ ...prev, time: timeStr }));
    if (errors.time) setErrors((prev) => ({ ...prev, time: '' }));
  };

  const setQuickReason = (reasonText) => {
    setFormData((prev) => ({ ...prev, reason: reasonText }));
    if (errors.reason) setErrors((prev) => ({ ...prev, reason: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patient) newErrors.patient = 'Please select a patient';
    if (!formData.doctor) newErrors.doctor = 'Please select a physician';
    if (!formData.date) newErrors.date = 'Appointment date is required';
    if (!formData.time.trim()) newErrors.time = 'Appointment time is required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason for consultation is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (err) {
      console.error(err);
      setErrors((prev) => ({
        ...prev,
        submit: err.message || 'Failed to submit appointment record',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const commonReasons = [
    'General Health Consultation',
    'Follow-up Review',
    'Prescription & Medication Adjustment',
    'Cardiology Diagnostic Review',
    'Post-Surgery Checkup',
    'Emergency Assessment',
  ];

  const popularTimeSlots = [
    '09:00 AM',
    '10:30 AM',
    '11:45 AM',
    '02:00 PM',
    '03:30 PM',
    '05:00 PM',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-xl transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 animate-scale-in max-h-[92vh] flex flex-col">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-600" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 text-sm">
                📅
              </span>
              {appointment ? 'Edit & Reschedule Appointment' : 'Book Clinical Appointment'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {appointment
                ? 'Modify scheduling time, attending doctor, or clinical visit reason'
                : 'Schedule a patient consultation with an attending medical specialist'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {errors.submit && (
            <div className="rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
              {errors.submit}
            </div>
          )}

          {/* Patient Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Patient <span className="text-rose-500">*</span>
            </label>
            {patients.length === 0 ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                ⚠️ No patients registered in the system. Please register a patient before booking an appointment.
              </div>
            ) : (
              <select
                name="patient"
                value={formData.patient}
                onChange={handleChange}
                className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.patient
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
                }`}
              >
                <option value="" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">-- Choose Patient --</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    {p.name} {p.disease ? `(${p.disease})` : ''} - Phone: {p.phone || 'N/A'}
                  </option>
                ))}
              </select>
            )}
            {errors.patient && <p className="text-[11px] text-rose-500 mt-1">{errors.patient}</p>}
          </div>

          {/* Doctor Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Physician / Specialist <span className="text-rose-500">*</span>
            </label>
            {doctors.length === 0 ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                ⚠️ No physicians available. Please register a doctor first.
              </div>
            ) : (
              <select
                name="doctor"
                value={formData.doctor}
                onChange={handleChange}
                className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.doctor
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-800'
                }`}
              >
                <option value="" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">-- Choose Attending Physician --</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    {d.name.startsWith('Dr.') ? d.name : `Dr. ${d.name}`} - {d.specialization} [{d.availability || 'Available'}]
                  </option>
                ))}
              </select>
            )}
            {errors.doctor && <p className="text-[11px] text-rose-500 mt-1">{errors.doctor}</p>}
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Date Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.date
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
                }`}
              />
              {/* Quick Date Pills */}
              <div className="flex gap-1.5 mt-2">
                <button
                  type="button"
                  onClick={() => setQuickDate(getTodayString())}
                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950/40 dark:hover:text-teal-400 cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate(getFutureDateString(1))}
                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950/40 dark:hover:text-teal-400 cursor-pointer"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate(getFutureDateString(3))}
                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-teal-950/40 dark:hover:text-teal-400 cursor-pointer"
                >
                  +3 Days
                </button>
              </div>
              {errors.date && <p className="text-[11px] text-rose-500 mt-1">{errors.date}</p>}
            </div>

            {/* Time Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Time Slot <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="time"
                placeholder="e.g. 10:30 AM or 14:00"
                value={formData.time}
                onChange={handleChange}
                className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.time
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
                }`}
              />
              {/* Popular time slots */}
              <div className="flex flex-wrap gap-1 mt-2">
                {popularTimeSlots.slice(0, 4).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setQuickTime(slot)}
                    className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                  >
                    {slot}
                  </button>
                ))}
              </div>
              {errors.time && <p className="text-[11px] text-rose-500 mt-1">{errors.time}</p>}
            </div>
          </div>

          {/* Reason for Visit */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Reason for Visit / Clinical Symptoms <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="reason"
              rows="3"
              placeholder="e.g. Follow-up consultation for hypertension, checking prescription dosage..."
              value={formData.reason}
              onChange={handleChange}
              className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white resize-none ${
                errors.reason
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
              }`}
            />
            {/* Quick reason suggestions */}
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {commonReasons.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setQuickReason(reason)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600 hover:border-teal-300 hover:bg-teal-50/70 hover:text-teal-800 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                >
                  + {reason}
                </button>
              ))}
            </div>
            {errors.reason && <p className="text-[11px] text-rose-500 mt-1">{errors.reason}</p>}
          </div>

          {/* Status (especially when editing) */}
          {appointment && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Appointment Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Scheduled', 'Completed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, status: st }))}
                    className={`rounded-lg py-2 text-xs font-semibold border transition-all cursor-pointer ${
                      formData.status === st
                        ? st === 'Scheduled'
                          ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
                          : st === 'Completed'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {st === 'Scheduled' && '⏳ '}
                    {st === 'Completed' && '✓ '}
                    {st === 'Cancelled' && '✕ '}
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || patients.length === 0 || doctors.length === 0}
            className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-teal-700 disabled:opacity-50 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </>
            ) : appointment ? (
              'Save Changes'
            ) : (
              'Confirm Appointment'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
