import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsDashboard from './components/StatsDashboard';
import PatientList from './components/PatientList';
import PatientForm from './components/PatientForm';
import PatientDetailModal from './components/PatientDetailModal';

// New Imports
import DoctorList from './components/DoctorList';
import DoctorForm from './components/DoctorForm';
import DoctorDetailModal from './components/DoctorDetailModal';
import BedList from './components/BedList';
import BedForm from './components/BedForm';
import BedDetailModal from './components/BedDetailModal';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data lists state
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [beds, setBeds] = useState([]);
  
  // Patient Modals state
  const [isPatientFormOpen, setIsPatientFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isPatientDetailOpen, setIsPatientDetailOpen] = useState(false);

  // Doctor Modals state
  const [isDoctorFormOpen, setIsDoctorFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isDoctorDetailOpen, setIsDoctorDetailOpen] = useState(false);

  // Bed Modals state
  const [isBedFormOpen, setIsBedFormOpen] = useState(false);
  const [editingBed, setEditingBed] = useState(null);
  const [selectedBed, setSelectedBed] = useState(null);
  const [isBedDetailOpen, setIsBedDetailOpen] = useState(false);
  
  // General status state
  const [isBackendConnected, setIsBackendConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Auto-clear notification after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  // ----------------------------------------------------
  // FETCH HANDLERS
  // ----------------------------------------------------
  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      if (!res.ok) throw new Error('Failed to retrieve patient registry');
      const data = await res.json();
      setPatients(data);
      setIsBackendConnected(true);
    } catch (err) {
      console.error(err);
      setIsBackendConnected(false);
      showNotification('Could not connect to server. Running offline mode.', 'error');
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch('/api/doctors');
      if (!res.ok) throw new Error('Failed to retrieve doctor roster');
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBeds = async () => {
    try {
      const res = await fetch('/api/beds');
      if (!res.ok) throw new Error('Failed to retrieve bed status');
      const data = await res.json();
      setBeds(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([fetchPatients(), fetchDoctors(), fetchBeds()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ----------------------------------------------------
  // PATIENT CRUD OPERATORS
  // ----------------------------------------------------
  const handlePatientFormSubmit = async (formData) => {
    const isEditing = !!editingPatient;
    const url = isEditing ? `/api/patients/${editingPatient._id}` : '/api/patients';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Operation failed');
      }

      const savedPatient = await res.json();

      if (isEditing) {
        setPatients(prev => prev.map(p => p._id === savedPatient._id ? savedPatient : p));
        if (selectedPatient && selectedPatient._id === savedPatient._id) {
          setSelectedPatient(savedPatient);
        }
        showNotification(`Updated records for patient ${savedPatient.name}`);
      } else {
        setPatients(prev => [savedPatient, ...prev]);
        showNotification(`Successfully registered patient ${savedPatient.name}`);
      }
      // Re-fetch beds in case a patient change propagates to beds
      fetchBeds();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleDeletePatient = async (id) => {
    const confirmed = window.confirm('Are you sure you want to permanently delete this patient record? This action cannot be undone.');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/patients/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Deletion failed');

      setPatients(prev => prev.filter(p => p._id !== id));
      showNotification('Patient record deleted successfully', 'warning');
      setIsPatientDetailOpen(false);
      setSelectedPatient(null);
      // Refresh beds since this patient might have occupied a bed
      fetchBeds();
    } catch (err) {
      console.error(err);
      showNotification('Error deleting patient record. Try again.', 'error');
    }
  };

  // ----------------------------------------------------
  // DOCTOR CRUD OPERATORS
  // ----------------------------------------------------
  const handleDoctorFormSubmit = async (formData) => {
    const isEditing = !!editingDoctor;
    const url = isEditing ? `/api/doctors/${editingDoctor._id}` : '/api/doctors';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Operation failed');
      }

      const savedDoctor = await res.json();

      if (isEditing) {
        setDoctors(prev => prev.map(d => d._id === savedDoctor._id ? savedDoctor : d));
        if (selectedDoctor && selectedDoctor._id === savedDoctor._id) {
          setSelectedDoctor(savedDoctor);
        }
        showNotification(`Updated records for Dr. ${savedDoctor.name}`);
      } else {
        setDoctors(prev => [savedDoctor, ...prev]);
        showNotification(`Successfully registered Dr. ${savedDoctor.name}`);
      }
      fetchBeds();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleDeleteDoctor = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this doctor profile?');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/doctors/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Deletion failed');

      setDoctors(prev => prev.filter(d => d._id !== id));
      showNotification('Doctor profile removed', 'warning');
      setIsDoctorDetailOpen(false);
      setSelectedDoctor(null);
      fetchBeds();
    } catch (err) {
      console.error(err);
      showNotification('Error removing doctor profile.', 'error');
    }
  };

  const handleUpdateDoctorAvailability = async (id, availability) => {
    try {
      const res = await fetch(`/api/doctors/availability/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability }),
      });

      if (!res.ok) throw new Error('Status update failed');
      const updatedDoctor = await res.json();

      setDoctors(prev => prev.map(d => d._id === id ? updatedDoctor : d));
      if (selectedDoctor && selectedDoctor._id === id) {
        setSelectedDoctor(updatedDoctor);
      }
      showNotification(`Availability updated for Dr. ${updatedDoctor.name}`);
    } catch (err) {
      console.error(err);
      showNotification('Error updating availability status.', 'error');
    }
  };

  // ----------------------------------------------------
  // BED CRUD & ALLOCATION OPERATORS
  // ----------------------------------------------------
  const handleBedFormSubmit = async (formData) => {
    const isEditing = !!editingBed;
    const url = isEditing ? `/api/beds/${editingBed._id}` : '/api/beds';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Operation failed');
      }

      const savedBed = await res.json();

      // Refetch full beds to populate patient/doctor references properly
      await fetchBeds();

      if (isEditing) {
        showNotification(`Updated specifications for bed ${savedBed.bedNumber}`);
      } else {
        showNotification(`Successfully registered bed ${savedBed.bedNumber}`);
      }
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleDeleteBed = async (id) => {
    const confirmed = window.confirm('Are you sure you want to remove this bed specification?');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/beds/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Bed deletion failed');

      setBeds(prev => prev.filter(b => b._id !== id));
      showNotification('Bed removed from registry', 'warning');
      setIsBedDetailOpen(false);
      setSelectedBed(null);
    } catch (err) {
      console.error(err);
      showNotification('Error removing bed.', 'error');
    }
  };

  const handleAssignBed = async (bedId, patientId, doctorId) => {
    try {
      const res = await fetch(`/api/beds/${bedId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, doctorId }),
      });

      if (!res.ok) throw new Error('Allocation failed');
      const updatedBed = await res.json();

      setBeds(prev => prev.map(b => b._id === bedId ? updatedBed : b));
      if (selectedBed && selectedBed._id === bedId) {
        setSelectedBed(updatedBed);
      }
      
      if (patientId) {
        showNotification(`Patient assigned to bed ${updatedBed.bedNumber}`);
      } else {
        showNotification(`Bed ${updatedBed.bedNumber} is now vacant`);
      }
    } catch (err) {
      console.error(err);
      showNotification('Error changing bed allocation.', 'error');
    }
  };

  // ----------------------------------------------------
  // TESTING DEMO DATA SEEDER
  // ----------------------------------------------------
  const handleSeedDemoData = async () => {
    const demoPatients = [
      { name: 'John Doe', age: 34, gender: 'Male', disease: 'Hypertension', phone: '+1 555-1234', address: '102 Medical Park Drive, Apt 4B' },
      { name: 'Jane Smith', age: 29, gender: 'Female', disease: 'Diabetes Type 2', phone: '+1 555-5678', address: '44 Oak Street, Sector 7' },
      { name: 'Alex Rivera', age: 42, gender: 'Other', disease: 'Acute Asthma', phone: '+1 555-9012', address: '89 Pine Road, Suite 210' },
      { name: 'Sarah Connor', age: 51, gender: 'Female', disease: 'Chronic Back Pain', phone: '+1 555-4321', address: '12 Cyberdyne Way' },
      { name: 'Robert Chen', age: 67, gender: 'Male', disease: 'Cardiovascular Disease', phone: '+1 555-8765', address: '305 Sakura Gardens' }
    ];

    const demoDoctors = [
      { name: 'Dr. Helen Carter', specialization: 'Cardiology', qualification: 'MD, FACC', experience: 14, phone: '+1 555-9876', email: 'helen.carter@hospital.com', address: 'Wing B, Suite 104', availability: 'Available' },
      { name: 'Dr. Marcus Vance', specialization: 'Neurology', qualification: 'MD, PhD', experience: 18, phone: '+1 555-4567', email: 'marcus.vance@hospital.com', address: 'Wing A, Suite 305', availability: 'Available' },
      { name: 'Dr. Sarah Lin', specialization: 'Pediatrics', qualification: 'MD, FAAP', experience: 8, phone: '+1 555-3210', email: 'sarah.lin@hospital.com', address: 'Wing C, Suite 12', availability: 'Busy' },
      { name: 'Dr. Arthur Pendelton', specialization: 'Emergency Medicine', qualification: 'MD', experience: 5, phone: '+1 555-0987', email: 'arthur.p@hospital.com', address: 'ER Main Office', availability: 'Available' }
    ];

    const demoBeds = [
      { bedNumber: 'ICU-301', type: 'ICU', ward: 'Intensive Care - A', status: 'Available', notes: 'Ventilator attached' },
      { bedNumber: 'ICU-302', type: 'ICU', ward: 'Intensive Care - A', status: 'Available', notes: 'Pulse oximeter calibrated' },
      { bedNumber: 'DELUXE-201', type: 'Deluxe', ward: 'Private Wing B', status: 'Available', notes: 'Private patient suite with garden view' },
      { bedNumber: 'GEN-101', type: 'General', ward: 'General Ward East', status: 'Available', notes: 'Bed near central station' },
      { bedNumber: 'GEN-102', type: 'General', ward: 'General Ward East', status: 'Maintenance', notes: 'Awaiting sanitization cycles' },
      { bedNumber: 'ER-01', type: 'Emergency', ward: 'Trauma Unit ER', status: 'Available', notes: 'Full crash cart adjacent' }
    ];

    try {
      showNotification('Seeding database profiles...', 'warning');
      
      // Post patients
      for (const p of demoPatients) {
        await fetch('/api/patients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p),
        });
      }

      // Post doctors
      for (const d of demoDoctors) {
        await fetch('/api/doctors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(d),
        });
      }

      // Post beds
      for (const b of demoBeds) {
        await fetch('/api/beds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(b),
        });
      }

      showNotification('Database seeded successfully!', 'success');
      await fetchAllData();
    } catch (err) {
      console.error(err);
      showNotification('Error seeding medical test data.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 animate-scale-in">
          <div className={`flex items-center gap-3.5 rounded-xl px-4 py-3.5 shadow-2xl border ${
            notification.type === 'error' 
              ? 'bg-rose-50 border-rose-100 text-rose-800 dark:bg-rose-950/90 dark:border-rose-900 dark:text-rose-200' 
              : notification.type === 'warning'
              ? 'bg-amber-50 border-amber-100 text-amber-800 dark:bg-amber-950/90 dark:border-amber-900 dark:text-amber-200'
              : 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/90 dark:border-emerald-900 dark:text-emerald-200'
          }`}>
            <span className={`h-2.5 w-2.5 rounded-full ${
              notification.type === 'error' ? 'bg-rose-500' : notification.type === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
            }`} />
            <p className="text-sm font-semibold">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Navbar header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        patientCount={patients.length}
        doctorCount={doctors.length}
        bedCount={beds.filter(b => b.status === 'Available').length}
        isBackendConnected={isBackendConnected}
      />

      {/* Main Container */}
      <main className="flex-grow mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {loading && patients.length === 0 && doctors.length === 0 ? (
          /* Loading Skeletal State */
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <svg className="h-10 w-10 animate-spin text-teal-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-sm font-medium text-slate-400">Loading HMS Dashboard Records...</p>
          </div>
        ) : (
          <>
            {/* Seed mock profiles option if DB is empty */}
            {patients.length === 0 && doctors.length === 0 && beds.length === 0 && (
              <div className="mb-6 rounded-xl border border-dashed border-teal-200 bg-teal-50/30 p-5 text-center dark:border-teal-900/50 dark:bg-teal-950/10">
                <h3 className="font-bold text-teal-800 dark:text-teal-400">Empty Database Detected</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
                  Your medical database is currently empty. You can register profiles manually, or seed the system with comprehensive clinical test data below.
                </p>
                <button
                  onClick={handleSeedDemoData}
                  className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-teal-700 transition-all cursor-pointer animate-pulse"
                >
                  Seed Roster & Wards Demo Data
                </button>
              </div>
            )}

            {/* Active view switcher */}
            {activeTab === 'dashboard' && (
              <StatsDashboard 
                patients={patients} 
                doctors={doctors}
                beds={beds}
                onAddPatientClick={() => {
                  setEditingPatient(null);
                  setIsPatientFormOpen(true);
                }}
                onViewPatientsClick={() => setActiveTab('patients')}
                onAddDoctorClick={() => {
                  setEditingDoctor(null);
                  setIsDoctorFormOpen(true);
                }}
                onViewDoctorsClick={() => setActiveTab('doctors')}
                onAddBedClick={() => {
                  setEditingBed(null);
                  setIsBedFormOpen(true);
                }}
                onViewBedsClick={() => setActiveTab('beds')}
              />
            )}

            {activeTab === 'patients' && (
              <PatientList 
                patients={patients}
                onAddPatientClick={() => {
                  setEditingPatient(null);
                  setIsPatientFormOpen(true);
                }}
                onViewDetails={(p) => {
                  setSelectedPatient(p);
                  setIsPatientDetailOpen(true);
                }}
                onEdit={(p) => {
                  setEditingPatient(p);
                  setIsPatientDetailOpen(false);
                  setIsPatientFormOpen(true);
                }}
                onDelete={handleDeletePatient}
              />
            )}

            {activeTab === 'doctors' && (
              <DoctorList
                doctors={doctors}
                onAddDoctorClick={() => {
                  setEditingDoctor(null);
                  setIsDoctorFormOpen(true);
                }}
                onViewDetails={(d) => {
                  setSelectedDoctor(d);
                  setIsDoctorDetailOpen(true);
                }}
                onEdit={(d) => {
                  setEditingDoctor(d);
                  setIsDoctorDetailOpen(false);
                  setIsDoctorFormOpen(true);
                }}
                onDelete={handleDeleteDoctor}
                onUpdateAvailability={handleUpdateDoctorAvailability}
              />
            )}

            {activeTab === 'beds' && (
              <BedList
                beds={beds}
                onAddBedClick={() => {
                  setEditingBed(null);
                  setIsBedFormOpen(true);
                }}
                onViewDetails={(b) => {
                  setSelectedBed(b);
                  setIsBedDetailOpen(true);
                }}
                onEdit={(b) => {
                  setEditingBed(b);
                  setIsBedDetailOpen(false);
                  setIsBedFormOpen(true);
                }}
                onDelete={handleDeleteBed}
              />
            )}
          </>
        )}
      </main>

      {/* ----------------------------------------------------
          MODALS & DIALOG FORMS
          ---------------------------------------------------- */}
      {/* Patient Form Modal */}
      <PatientForm 
        isOpen={isPatientFormOpen} 
        onClose={() => {
          setIsPatientFormOpen(false);
          setEditingPatient(null);
        }}
        onSubmit={handlePatientFormSubmit}
        patient={editingPatient}
      />

      {/* Patient Detail Modal */}
      <PatientDetailModal 
        isOpen={isPatientDetailOpen}
        onClose={() => {
          setIsPatientDetailOpen(false);
          setSelectedPatient(null);
        }}
        patient={selectedPatient}
        onEdit={(p) => {
          setEditingPatient(p);
          setIsPatientDetailOpen(false);
          setIsPatientFormOpen(true);
        }}
        onDelete={handleDeletePatient}
      />

      {/* Doctor Form Modal */}
      <DoctorForm
        isOpen={isDoctorFormOpen}
        onClose={() => {
          setIsDoctorFormOpen(false);
          setEditingDoctor(null);
        }}
        onSubmit={handleDoctorFormSubmit}
        doctor={editingDoctor}
      />

      {/* Doctor Detail Modal */}
      <DoctorDetailModal
        isOpen={isDoctorDetailOpen}
        onClose={() => {
          setIsDoctorDetailOpen(false);
          setSelectedDoctor(null);
        }}
        doctor={selectedDoctor}
        onEdit={(d) => {
          setEditingDoctor(d);
          setIsDoctorDetailOpen(false);
          setIsDoctorFormOpen(true);
        }}
        onDelete={handleDeleteDoctor}
        onUpdateAvailability={handleUpdateDoctorAvailability}
      />

      {/* Bed Form Modal */}
      <BedForm
        isOpen={isBedFormOpen}
        onClose={() => {
          setIsBedFormOpen(false);
          setEditingBed(null);
        }}
        onSubmit={handleBedFormSubmit}
        bed={editingBed}
      />

      {/* Bed Detail Modal */}
      <BedDetailModal
        isOpen={isBedDetailOpen}
        onClose={() => {
          setIsBedDetailOpen(false);
          setSelectedBed(null);
        }}
        bed={selectedBed}
        patients={patients}
        doctors={doctors}
        onEdit={(b) => {
          setEditingBed(b);
          setIsBedDetailOpen(false);
          setIsBedFormOpen(true);
        }}
        onDelete={handleDeleteBed}
        onAssign={handleAssignBed}
      />

      {/* Hospital Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-800 dark:bg-slate-900 flex-shrink-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MedFlow HMS Unified Operations. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
