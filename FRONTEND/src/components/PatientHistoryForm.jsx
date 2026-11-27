import React, { useState, useEffect } from 'react';

export default function PatientHistoryForm({
  isOpen,
  onClose,
  onSubmit,
  history,
  patients = [],
  doctors = [],
  prefillPatientId = null,
  prefillDoctorId = null,
}) {
  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    recordDate: '',
    recordType: 'Consultation',
    diagnosis: '',
    symptoms: '',
    treatmentNotes: '',
    status: 'Active',
    allergies: '',
    labResults: '',
    followUpDate: '',
    vitals: {
      bloodPressure: '',
      heartRate: '',
      temperature: '',
      respiratoryRate: '',
      spO2: '',
      weight: '',
      height: '',
    },
    medications: [],
  });

  const [activeSection, setActiveSection] = useState('clinical'); // 'clinical', 'vitals', 'rx', 'notes'
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const RECORD_TYPES = [
    'Consultation',
    'Diagnosis',
    'Prescription',
    'Lab Test',
    'Surgery / Procedure',
    'Vital Signs',
    'Discharge Summary',
    'Follow-up',
  ];

  const STATUS_OPTIONS = ['Active', 'Under Observation', 'Resolved', 'Chronic'];

  useEffect(() => {
    if (history) {
      const recDate = history.recordDate
        ? new Date(history.recordDate).toISOString().split('T')[0]
        : '';
      const fDate = history.followUpDate
        ? new Date(history.followUpDate).toISOString().split('T')[0]
        : '';

      setFormData({
        patient: history.patient?._id || history.patient || '',
        doctor: history.doctor?._id || history.doctor || '',
        recordDate: recDate,
        recordType: history.recordType || 'Consultation',
        diagnosis: history.diagnosis || '',
        symptoms: Array.isArray(history.symptoms) ? history.symptoms.join(', ') : '',
        treatmentNotes: history.treatmentNotes || '',
        status: history.status || 'Active',
        allergies: Array.isArray(history.allergies) ? history.allergies.join(', ') : '',
        labResults: history.labResults || '',
        followUpDate: fDate,
        vitals: {
          bloodPressure: history.vitals?.bloodPressure || '',
          heartRate: history.vitals?.heartRate ?? '',
          temperature: history.vitals?.temperature ?? '',
          respiratoryRate: history.vitals?.respiratoryRate ?? '',
          spO2: history.vitals?.spO2 ?? '',
          weight: history.vitals?.weight ?? '',
          height: history.vitals?.height ?? '',
        },
        medications: Array.isArray(history.medications)
          ? history.medications.map((m) => ({
              medicineName: m.medicineName || '',
              dosage: m.dosage || '',
              frequency: m.frequency || '',
              duration: m.duration || '',
              instructions: m.instructions || '',
            }))
          : [],
      });
      setErrors({});
    } else {
      const todayStr = new Date().toISOString().split('T')[0];
      setFormData({
        patient: prefillPatientId || (patients[0]?._id ?? ''),
        doctor: prefillDoctorId || (doctors[0]?._id ?? ''),
        recordDate: todayStr,
        recordType: 'Consultation',
        diagnosis: '',
        symptoms: '',
        treatmentNotes: '',
        status: 'Active',
        allergies: '',
        labResults: '',
        followUpDate: '',
        vitals: {
          bloodPressure: '',
          heartRate: '',
          temperature: '',
          respiratoryRate: '',
          spO2: '',
          weight: '',
          height: '',
        },
        medications: [],
      });
      setErrors({});
    }
  }, [history, isOpen, prefillPatientId, prefillDoctorId, patients, doctors]);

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

  const handleVitalsChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      vitals: {
        ...prev.vitals,
        [name]: value,
      },
    }));
  };

  // Medication handlers
  const handleAddMedication = () => {
    setFormData((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        { medicineName: '', dosage: '', frequency: '', duration: '', instructions: '' },
      ],
    }));
  };

  const handleRemoveMedication = (index) => {
    setFormData((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index),
    }));
  };

  const handleMedicationChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.medications];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, medications: updated };
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patient) newErrors.patient = 'Please select a patient';
    if (!formData.diagnosis.trim()) newErrors.diagnosis = 'Diagnosis or case title is required';
    if (!formData.recordDate) newErrors.recordDate = 'Record date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      // Clean symptoms into array
      const symptomsArray = formData.symptoms
        ? formData.symptoms
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      // Clean allergies into array
      const allergiesArray = formData.allergies
        ? formData.allergies
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean)
        : [];

      // Filter out invalid medications
      const validMedications = formData.medications
        .filter((m) => m.medicineName && m.medicineName.trim())
        .map((m) => ({
          medicineName: m.medicineName.trim(),
          dosage: m.dosage ? m.dosage.trim() : '',
          frequency: m.frequency ? m.frequency.trim() : '',
          duration: m.duration ? m.duration.trim() : '',
          instructions: m.instructions ? m.instructions.trim() : '',
        }));

      // Parse vitals numbers
      const cleanedVitals = {
        bloodPressure: formData.vitals.bloodPressure?.trim() || '',
        heartRate: formData.vitals.heartRate ? Number(formData.vitals.heartRate) : null,
        temperature: formData.vitals.temperature ? Number(formData.vitals.temperature) : null,
        respiratoryRate: formData.vitals.respiratoryRate
          ? Number(formData.vitals.respiratoryRate)
          : null,
        spO2: formData.vitals.spO2 ? Number(formData.vitals.spO2) : null,
        weight: formData.vitals.weight ? Number(formData.vitals.weight) : null,
        height: formData.vitals.height ? Number(formData.vitals.height) : null,
      };

      const payload = {
        patient: formData.patient,
        doctor: formData.doctor || null,
        recordDate: new Date(formData.recordDate),
        recordType: formData.recordType,
        diagnosis: formData.diagnosis.trim(),
        symptoms: symptomsArray,
        treatmentNotes: formData.treatmentNotes.trim(),
        status: formData.status,
        allergies: allergiesArray,
        labResults: formData.labResults.trim(),
        followUpDate: formData.followUpDate ? new Date(formData.followUpDate) : null,
        vitals: cleanedVitals,
        medications: validMedications,
      };

      await onSubmit(payload);
      onClose();
    } catch (err) {
      setErrors({ api: err.message || 'Error saving patient history record' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all dark:bg-slate-900 animate-scale-in max-h-[90vh] flex flex-col">
        {/* Top Gradient Banner */}
        <div className="h-2 w-full bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-600" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {history ? 'Edit Patient Medical Record' : 'Log Patient Medical History'}
            </h3>
            <p className="text-xs text-slate-400">
              Record clinical diagnosis, vitals, prescriptions, and observation notes.
            </p>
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

        {/* Section Navigation Tabs */}
        <div className="flex border-b border-slate-100 bg-slate-50/60 px-6 dark:border-slate-800 dark:bg-slate-950/40 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveSection('clinical')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer ${
              activeSection === 'clinical'
                ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            📋 Diagnosis & Visit
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('vitals')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer ${
              activeSection === 'vitals'
                ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            💓 Vitals & Physical
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('rx')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSection === 'rx'
                ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            💊 Medications ({formData.medications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('notes')}
            className={`py-3 px-3.5 border-b-2 transition-all cursor-pointer ${
              activeSection === 'notes'
                ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            📝 Notes & Follow-up
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto px-6 py-4 space-y-4">
          {errors.api && (
            <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
              {errors.api}
            </div>
          )}

          {/* SECTION 1: CLINICAL / VISIT */}
          {activeSection === 'clinical' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Patient selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Select Patient *
                  </label>
                  <select
                    name="patient"
                    value={formData.patient}
                    onChange={handleChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                      errors.patient
                        ? 'border-rose-400'
                        : 'border-slate-200 focus:border-teal-500 dark:border-slate-800'
                    }`}
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.gender}, {p.age}y) - {p.disease}
                      </option>
                    ))}
                  </select>
                  {errors.patient && <p className="mt-1 text-xs text-rose-500">{errors.patient}</p>}
                </div>

                {/* Doctor selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Attending Physician
                  </label>
                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="">-- None / External Record --</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name.startsWith('Dr.') ? d.name : `Dr. ${d.name}`} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Record Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Record Date *
                  </label>
                  <input
                    type="date"
                    name="recordDate"
                    value={formData.recordDate}
                    onChange={handleChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                      errors.recordDate
                        ? 'border-rose-400'
                        : 'border-slate-200 focus:border-teal-500 dark:border-slate-800'
                    }`}
                  />
                  {errors.recordDate && (
                    <p className="mt-1 text-xs text-rose-500">{errors.recordDate}</p>
                  )}
                </div>

                {/* Record Type */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Record Category
                  </label>
                  <select
                    name="recordType"
                    value={formData.recordType}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  >
                    {RECORD_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Clinical Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Diagnosis / Primary Concern */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Diagnosis / Chief Complaint *
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={handleChange}
                  placeholder="e.g. Type 2 Diabetes Mellitus with Peripheral Neuropathy"
                  className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                    errors.diagnosis
                      ? 'border-rose-400'
                      : 'border-slate-200 focus:border-teal-500 dark:border-slate-800'
                  }`}
                />
                {errors.diagnosis && (
                  <p className="mt-1 text-xs text-rose-500">{errors.diagnosis}</p>
                )}
              </div>

              {/* Symptoms */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Reported Symptoms (comma-separated)
                </label>
                <input
                  type="text"
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleChange}
                  placeholder="e.g. Frequent urination, Blurred vision, Fatigue, Mild headache"
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Separate multiple symptoms with commas. They will render as badge tags.
                </p>
              </div>
            </div>
          )}

          {/* SECTION 2: VITALS */}
          {activeSection === 'vitals' && (
            <div className="space-y-4 animate-fade-in">
              <div className="rounded-lg bg-teal-50/50 p-3 text-xs text-teal-800 dark:bg-teal-950/20 dark:text-teal-300">
                Log patient physiological vitals taken during this clinical encounter.
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {/* Blood Pressure */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Blood Pressure (mmHg)
                  </label>
                  <input
                    type="text"
                    name="bloodPressure"
                    value={formData.vitals.bloodPressure}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 120/80"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Heart Rate */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Heart Rate (BPM)
                  </label>
                  <input
                    type="number"
                    name="heartRate"
                    value={formData.vitals.heartRate}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 72"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Body Temperature */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Temperature (°F)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="temperature"
                    value={formData.vitals.temperature}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 98.6"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* SpO2 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    SpO2 Oxygen (%)
                  </label>
                  <input
                    type="number"
                    name="spO2"
                    value={formData.vitals.spO2}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 98"
                    min="50"
                    max="100"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Respiratory Rate */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Resp Rate (/min)
                  </label>
                  <input
                    type="number"
                    name="respiratoryRate"
                    value={formData.vitals.respiratoryRate}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 16"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    name="weight"
                    value={formData.vitals.weight}
                    onChange={handleVitalsChange}
                    placeholder="e.g. 68.5"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: MEDICATIONS / RX */}
          {activeSection === 'rx' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Prescribed Medications
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Add active clinical prescription items given to the patient.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddMedication}
                  className="flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/40 dark:text-teal-300 cursor-pointer"
                >
                  + Add Medication
                </button>
              </div>

              {formData.medications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                  <p className="text-xs text-slate-400">No medications added for this record yet.</p>
                  <button
                    type="button"
                    onClick={handleAddMedication}
                    className="mt-2 text-xs font-bold text-teal-600 hover:underline cursor-pointer"
                  >
                    + Add first prescription item
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {formData.medications.map((med, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-950/40 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                          Medication #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(idx)}
                          className="text-xs font-medium text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                            Medicine Name *
                          </label>
                          <input
                            type="text"
                            value={med.medicineName}
                            onChange={(e) =>
                              handleMedicationChange(idx, 'medicineName', e.target.value)
                            }
                            placeholder="e.g. Metformin / Amoxicillin"
                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                            Dosage
                          </label>
                          <input
                            type="text"
                            value={med.dosage}
                            onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                            placeholder="e.g. 500 mg / 10 ml"
                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                            Frequency
                          </label>
                          <input
                            type="text"
                            value={med.frequency}
                            onChange={(e) =>
                              handleMedicationChange(idx, 'frequency', e.target.value)
                            }
                            placeholder="e.g. Twice daily (1-0-1)"
                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            value={med.duration}
                            onChange={(e) =>
                              handleMedicationChange(idx, 'duration', e.target.value)
                            }
                            placeholder="e.g. 14 days / Ongoing"
                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                            Special Instructions
                          </label>
                          <input
                            type="text"
                            value={med.instructions}
                            onChange={(e) =>
                              handleMedicationChange(idx, 'instructions', e.target.value)
                            }
                            placeholder="e.g. Take after meals with water"
                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: NOTES, ALLERGIES & FOLLOW-UP */}
          {activeSection === 'notes' && (
            <div className="space-y-4 animate-fade-in">
              {/* Treatment Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Clinical Treatment Notes & Observation
                </label>
                <textarea
                  name="treatmentNotes"
                  value={formData.treatmentNotes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="e.g. Patient advised dietary lifestyle adjustments, daily glucose tracking, and moderate physical activity."
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white resize-none"
                />
              </div>

              {/* Lab Results */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Lab Test Results & Diagnostic Findings
                </label>
                <textarea
                  name="labResults"
                  value={formData.labResults}
                  onChange={handleChange}
                  rows="2"
                  placeholder="e.g. Fasting Blood Sugar: 145 mg/dL, HbA1c: 7.2%, Serum Creatinine: 0.9 mg/dL"
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Allergies */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Known Patient Allergies (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="allergies"
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder="e.g. Penicillin, Sulfa drugs, Peanuts"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                {/* Follow-up Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Scheduled Follow-up Date
                  </label>
                  <input
                    type="date"
                    name="followUpDate"
                    value={formData.followUpDate}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800 mt-6">
            <div className="flex gap-2">
              {activeSection !== 'clinical' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeSection === 'notes') setActiveSection('rx');
                    else if (activeSection === 'rx') setActiveSection('vitals');
                    else if (activeSection === 'vitals') setActiveSection('clinical');
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 cursor-pointer"
                >
                  ← Previous section
                </button>
              )}
              {activeSection !== 'notes' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeSection === 'clinical') setActiveSection('vitals');
                    else if (activeSection === 'vitals') setActiveSection('rx');
                    else if (activeSection === 'rx') setActiveSection('notes');
                  }}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 cursor-pointer"
                >
                  Next section →
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-teal-700 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting && (
                  <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                {history ? 'Save Updates' : 'Commit Medical Record'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
