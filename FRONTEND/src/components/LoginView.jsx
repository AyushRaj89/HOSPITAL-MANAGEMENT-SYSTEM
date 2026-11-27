import React, { useState } from 'react';
import { useAuth, DEMO_CREDENTIALS } from '../context/AuthContext';

export default function LoginView() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (roleKey) => {
    setError('');
    setLoading(true);
    const creds = DEMO_CREDENTIALS[roleKey];
    setEmail(creds.email);
    setPassword(creds.password);

    try {
      await login(creds.email, creds.password);
    } catch (err) {
      setError(err.message || 'Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-300">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Icon */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xl shadow-teal-600/30">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
            stroke="currentColor"
            className="h-8 w-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 10.5V20a2 2 0 01-2 2H7a2 2 0 01-2-2v-9.5m14 0V9a2 2 0 00-2-2h-3m-7 3.5V9a2 2 0 012-2h3m0 0V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v2m7 0h-3"
            />
          </svg>
        </div>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          MedFlow HMS
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Hospital Operations Portal • Role-Based Access Control
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 sm:px-10">
          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300 flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Hospital Staff Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@medflow.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-teal-500 focus:bg-teal-50/40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-800 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-teal-500 focus:bg-teal-50/40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-800 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="h-4.5 w-4.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading && (
                <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              Sign In to Hospital Portal
            </button>
          </form>

          {/* Quick Demo Sign In Cards */}
          <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
            <span className="block text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              ⚡ Instant Demo Role Sign-In
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Admin Card */}
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                disabled={loading}
                className="group flex flex-col items-center justify-center p-3 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 hover:border-purple-300 dark:border-purple-900/40 dark:bg-purple-950/20 dark:hover:bg-purple-950/40 transition-all cursor-pointer text-center"
              >
                <span className="text-xl mb-1">👑</span>
                <span className="text-xs font-bold text-purple-900 dark:text-purple-300">
                  Administrator
                </span>
                <span className="text-[10px] text-purple-600/80 dark:text-purple-400">
                  Full Authority
                </span>
              </button>

              {/* Doctor Card */}
              <button
                type="button"
                onClick={() => handleQuickLogin('doctor')}
                disabled={loading}
                className="group flex flex-col items-center justify-center p-3 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 hover:border-indigo-300 dark:border-indigo-900/40 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 transition-all cursor-pointer text-center"
              >
                <span className="text-xl mb-1">🩺</span>
                <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300">
                  Doctor
                </span>
                <span className="text-[10px] text-indigo-600/80 dark:text-indigo-400">
                  Clinical Diagnoses
                </span>
              </button>

              {/* Receptionist Card */}
              <button
                type="button"
                onClick={() => handleQuickLogin('receptionist')}
                disabled={loading}
                className="group flex flex-col items-center justify-center p-3 rounded-xl border border-cyan-200 bg-cyan-50/50 hover:bg-cyan-100/70 hover:border-cyan-300 dark:border-cyan-900/40 dark:bg-cyan-950/20 dark:hover:bg-cyan-950/40 transition-all cursor-pointer text-center"
              >
                <span className="text-xl mb-1">📋</span>
                <span className="text-xs font-bold text-cyan-900 dark:text-cyan-300">
                  Receptionist
                </span>
                <span className="text-[10px] text-cyan-600/80 dark:text-cyan-400">
                  Admissions & Beds
                </span>
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500 dark:bg-slate-950 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Role Permission Overview:
              </p>
              <ul className="space-y-0.5 list-disc list-inside">
                <li><strong className="text-purple-700 dark:text-purple-400">Admin:</strong> Full CRUD on Doctors, Patients, Beds, Appointments, Medical Records & Users.</li>
                <li><strong className="text-indigo-700 dark:text-indigo-400">Doctor:</strong> Patient Records, Medical History (Vitals/Rx/Diagnosis), Appointments completion.</li>
                <li><strong className="text-cyan-700 dark:text-cyan-400">Receptionist:</strong> Patient Registration, Bed Allocation, Scheduling Appointments (Read-only on Rx).</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
