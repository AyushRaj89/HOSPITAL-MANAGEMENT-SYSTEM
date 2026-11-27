import React, { useState, useEffect } from 'react';

export default function BedForm({ isOpen, onClose, onSubmit, bed }) {
  const [formData, setFormData] = useState({
    bedNumber: '',
    type: 'General',
    ward: 'General',
    status: 'Available',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (bed) {
      setFormData({
        bedNumber: bed.bedNumber || '',
        type: bed.type || 'General',
        ward: bed.ward || 'General',
        status: bed.status || 'Available',
        notes: bed.notes || '',
      });
      setErrors({});
    } else {
      setFormData({
        bedNumber: '',
        type: 'General',
        ward: 'General',
        status: 'Available',
        notes: '',
      });
      setErrors({});
    }
  }, [bed, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.bedNumber.trim()) newErrors.bedNumber = 'Bed number is required';
    if (!formData.type) newErrors.type = 'Bed type is required';
    if (!formData.ward.trim()) newErrors.ward = 'Ward name is required';
    if (!formData.status) newErrors.status = 'Status is required';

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
            {bed ? 'Edit Bed Specifications' : 'Add New Hospital Bed'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-4 flex-grow overflow-y-auto pr-1 space-y-4">
          {errors.api && (
            <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
              {errors.api}
            </div>
          )}

          {/* Bed Number */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Bed Number *
            </label>
            <input
              type="text"
              name="bedNumber"
              value={formData.bedNumber}
              onChange={handleChange}
              placeholder="e.g. ICU-302, G-105"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                errors.bedNumber
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
              }`}
            />
            {errors.bedNumber && (
              <p className="mt-1 text-xs text-rose-500">{errors.bedNumber}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Bed Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Bed Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                <option value="General" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">General</option>
                <option value="ICU" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">ICU</option>
                <option value="Deluxe" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Deluxe</option>
                <option value="Emergency" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Emergency</option>
              </select>
            </div>

            {/* Ward */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Ward / Section *
              </label>
              <input
                type="text"
                name="ward"
                value={formData.ward}
                onChange={handleChange}
                placeholder="e.g. East Wing, Ward A"
                className={`w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition-all dark:bg-slate-950 dark:text-white ${
                  errors.ward
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800'
                }`}
              />
              {errors.ward && (
                <p className="mt-1 text-xs text-rose-500">{errors.ward}</p>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Initial Bed Status *
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={bed && bed.status === 'Occupied'} // Cannot manually change status to Occupied/Available here if it's Occupied - should discharge or assign in detail modal
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white disabled:opacity-60"
            >
              <option value="Available" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Available</option>
              <option value="Maintenance" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Maintenance</option>
              {bed && bed.status === 'Occupied' && <option value="Occupied" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">Occupied</option>}
            </select>
            {bed && bed.status === 'Occupied' && (
              <p className="mt-1 text-[10px] text-slate-400">Bed is currently assigned. Discharge the patient first to change standard parameters.</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Equipment / Maintenance Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="e.g. Equipped with pulse oximeter, oxygen outlet. Ventilator available."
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
              {bed ? 'Save Specifications' : 'Add Bed'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
