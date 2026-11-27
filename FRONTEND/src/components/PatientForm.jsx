import React, { useState, useEffect } from 'react';

export default function PatientForm({ isOpen, onClose, onSubmit, patient }) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    disease: '',
    phone: '',
    address: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name || '',
        age: patient.age || '',
        gender: patient.gender || 'Male',
        disease: patient.disease || '',
        phone: patient.phone || '',
        address: patient.address || '',
      });
      setErrors({});
    } else {
      setFormData({
        name: '',
        age: '',
        gender: 'Male',
        disease: '',
        phone: '',
        address: '',
      });
      setErrors({});
    }
  }, [patient, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for that field when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Patient name is required';
    
    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else {
      const parsedAge = parseInt(formData.age, 10);
      if (isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 125) {
        newErrors.age = 'Please enter a valid age between 1 and 125';
      }
    }

    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.disease.trim()) newErrors.disease = 'Medical case/disease details are required';
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      // Basic phone regex (digits, spaces, optional plus)
      const phoneRegex = /^[+]?[0-9\s-]{7,15}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        newErrors.phone = 'Enter a valid phone number (7-15 digits)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = {
        ...formData,
        age: parseInt(formData.age, 10),
      };
      await onSubmit(submitData);
      onClose();
    } catch (err) {
      setErrors({ api: err.message || 'Something went wrong. Please try again.' });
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
      
      {/* Modal Content */}
      <div className="relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 animate-scale-in max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 flex-shrink-0">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {patient ? 'Edit Patient Record' : 'Register New Patient'}
          </h3>
          <button 
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="mt-4 flex-grow overflow-y-auto pr-1 space-y-4">
          {errors.api && (
            <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
              {errors.api}
            </div>
          )}

          {/* Patient Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                errors.name
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Patient Age */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Age *
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g. 35"
                min="1"
                max="120"
                className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.age
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
                }`}
              />
              {errors.age && (
                <p className="mt-1 text-xs text-rose-500">{errors.age}</p>
              )}
            </div>

            {/* Patient Gender */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Gender *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                <option value="Male" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Male</option>
                <option value="Female" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Female</option>
                <option value="Other" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Other</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-xs text-rose-500">{errors.gender}</p>
              )}
            </div>
          </div>

          {/* Patient Phone */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Contact Phone *
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +1 555-0199"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                errors.phone
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
              }`}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>
            )}
          </div>

          {/* Disease / Medical Diagnosis */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Diagnosed Disease / Medical Case *
            </label>
            <input
              type="text"
              name="disease"
              value={formData.disease}
              onChange={handleChange}
              placeholder="e.g. Chronic Hypertension"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                errors.disease
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
              }`}
            />
            {errors.disease && (
              <p className="mt-1 text-xs text-rose-500">{errors.disease}</p>
            )}
          </div>

          {/* Home Address */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Residential Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g. 123 Health Ave, Suite 400"
              rows="3"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 mt-6 flex-shrink-0">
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
              {patient ? 'Save Changes' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
