import React, { useState, useEffect } from 'react';
import {
  CenterInfo,
  ClinicalNote,
  ConditionItem,
  DashboardStats,
  Doctor,
  DynamicQuestion,
  FollowUpRecord,
  HijamaPoint,
  Patient,
  Protocol,
  SafetyRule,
  SystemAuditLog,
  TreatmentSession,
  User
} from './types';
import { Header } from './components/common/Header';
import { ActiveTab, Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { CenterInfoModal } from './components/common/CenterInfoModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { NewPatientWizard } from './components/patients/NewPatientWizard';
import { PatientDirectory } from './components/patients/PatientDirectory';
import { ProtocolLibrary } from './components/protocols/ProtocolLibrary';
import { PointsLibrary } from './components/points/PointsLibrary';
import { SunnahPointsView } from './components/sunnah/SunnahPointsView';
import { FollowUpManager } from './components/followups/FollowUpManager';
import { SettingsView } from './components/settings/SettingsView';
import { PrintableReportModal } from './components/reports/PrintableReportModal';
import { LoginView } from './components/auth/LoginView';
import { DoctorDirectoryView } from './components/doctors/DoctorDirectoryView';
import { ClinicalNotesView } from './components/notes/ClinicalNotesView';
import {
  DEFAULT_CENTER_INFO,
  DEFAULT_CONDITIONS,
  DEFAULT_FOLLOWUPS,
  DEFAULT_HIJAMA_POINTS,
  DEFAULT_PATIENTS,
  DEFAULT_PROTOCOLS,
  DEFAULT_QUESTIONS,
  DEFAULT_SAFETY_RULES,
  DEFAULT_SESSIONS,
  DEFAULT_STATS,
  DEFAULT_USERS,
  DEFAULT_DOCTORS,
  DEFAULT_CLINICAL_NOTES
} from './data/seedData';

export function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('chc_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      id: 'usr-1',
      username: 'abdullah',
      name: 'মুহা. আব্দুল্লাহ',
      role: 'ADMIN',
      title: 'চিফ হিজামা প্র্যাকটিশনার ও ক্লিনিক্যাল থেরাপিস্ট',
      phone: '01876459553',
    };
  });

  // App core state
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [centerInfo, setCenterInfo] = useState<CenterInfo>(DEFAULT_CENTER_INFO);
  const [stats, setStats] = useState<DashboardStats>(DEFAULT_STATS);
  const [patients, setPatients] = useState<Patient[]>(DEFAULT_PATIENTS);
  const [sessions, setSessions] = useState<TreatmentSession[]>(DEFAULT_SESSIONS);
  const [protocols, setProtocols] = useState<Protocol[]>(DEFAULT_PROTOCOLS);
  const [points, setPoints] = useState<HijamaPoint[]>(DEFAULT_HIJAMA_POINTS);
  const [conditions, setConditions] = useState<ConditionItem[]>(DEFAULT_CONDITIONS);
  const [questions, setQuestions] = useState<DynamicQuestion[]>(DEFAULT_QUESTIONS);
  const [safetyRules, setSafetyRules] = useState<SafetyRule[]>(DEFAULT_SAFETY_RULES);
  const [followups, setFollowups] = useState<FollowUpRecord[]>(DEFAULT_FOLLOWUPS);
  const [doctors, setDoctors] = useState<Doctor[]>(DEFAULT_DOCTORS);
  const [notes, setNotes] = useState<ClinicalNote[]>(DEFAULT_CLINICAL_NOTES);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>([]);

  // PWA Install state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(false);

  // Modals state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCenterInfoOpen, setIsCenterInfoOpen] = useState(false);
  const [printableSession, setPrintableSession] = useState<TreatmentSession | null>(null);
  const [printablePatient, setPrintablePatient] = useState<Patient | null>(null);

  // Initial Data Fetch from Backend API
  const fetchAllData = async () => {
    try {
      // 1. Center Info
      const infoRes = await fetch('/api/center/info');
      if (infoRes.ok) {
        const infoData = await infoRes.json();
        setCenterInfo(infoData);
      }

      // 2. Stats
      const statsRes = await fetch('/api/dashboard/stats');
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 3. Patients
      const ptsRes = await fetch('/api/patients');
      if (ptsRes.ok) {
        const ptsData = await ptsRes.json();
        setPatients(ptsData);
      }

      // 4. Protocols
      const protoRes = await fetch('/api/protocols');
      if (protoRes.ok) {
        const protoData = await protoRes.json();
        setProtocols(protoData);
      }

      // 5. Points
      const pointsRes = await fetch('/api/points');
      if (pointsRes.ok) {
        const pointsData = await pointsRes.json();
        setPoints(pointsData);
      }

      // 6. Conditions & Questions & Safety rules
      const condRes = await fetch('/api/conditions');
      if (condRes.ok) {
        const condData = await condRes.json();
        setConditions(condData);
      }

      const qRes = await fetch('/api/questions');
      if (qRes.ok) {
        const qData = await qRes.json();
        setQuestions(qData);
      }

      const sRes = await fetch('/api/safety-rules');
      if (sRes.ok) {
        const sData = await sRes.json();
        setSafetyRules(sData);
      }

      // 7. Sessions
      const sessRes = await fetch('/api/sessions');
      if (sessRes.ok) {
        const sessData = await sessRes.json();
        setSessions(sessData);
      }

      // 8. Followups
      const fRes = await fetch('/api/followups');
      if (fRes.ok) {
        const fData = await fRes.json();
        setFollowups(fData);
      }

      // 9. Doctors
      const docRes = await fetch('/api/doctors');
      if (docRes.ok) {
        const docData = await docRes.json();
        if (Array.isArray(docData) && docData.length > 0) {
          setDoctors(docData);
        }
      }

      // 10. Notes
      const noteRes = await fetch('/api/notes');
      if (noteRes.ok) {
        const noteData = await noteRes.json();
        if (Array.isArray(noteData) && noteData.length > 0) {
          setNotes(noteData);
        }
      }
    } catch (err) {
      console.warn('Backend API connection notice, running with local store fallback', err);
    }
  };

  useEffect(() => {
    fetchAllData();

    // PWA Install prompt listener
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPwa(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) {
      alert('অ্যাপটি ব্রাউজারের মেনু (⋮ বা Share) থেকে "Add to Home screen" / "Install App" অপশনে ক্লিক করে ইনস্টল করতে পারেন।');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setCanInstallPwa(false);
      setDeferredPrompt(null);
    }
  };

  // Login handler
  const handleLogin = (username: string, role: 'ADMIN' | 'THERAPIST') => {
    const user: User = {
      id: 'usr-1',
      username,
      name: role === 'ADMIN' ? 'মুহা. আব্দুল্লাহ' : 'সহকারী থেরাপিস্ট',
      role,
      title: 'চিফ হিজামা প্র্যাকটিশনার ও ক্লিনিক্যাল থেরাপিস্ট',
      phone: centerInfo.phone,
    };
    setCurrentUser(user);
    localStorage.setItem('chc_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('chc_user');
  };

  // Doctors management handlers
  const handleAddDoctor = async (docData: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docData),
      });
      if (res.ok) {
        const newDoc = await res.json();
        setDoctors((prev) => [newDoc, ...prev]);
        return;
      }
    } catch (e) {
      console.error(e);
    }
    const fallback: Doctor = {
      id: 'doc-' + Date.now(),
      ...docData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setDoctors((prev) => [fallback, ...prev]);
  };

  const handleUpdateDoctor = async (id: string, docData: Partial<Doctor>) => {
    try {
      const res = await fetch(`/api/doctors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docData),
      });
      if (res.ok) {
        const updated = await res.json();
        setDoctors((prev) => prev.map((d) => (d.id === id ? updated : d)));
        return;
      }
    } catch (e) {
      console.error(e);
    }
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...docData, updatedAt: new Date().toISOString() } : d)));
  };

  const handleDeleteDoctor = async (id: string) => {
    try {
      await fetch(`/api/doctors/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  // Notes management handlers
  const handleAddNote = async (noteData: Omit<ClinicalNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData),
      });
      if (res.ok) {
        const newNote = await res.json();
        setNotes((prev) => [newNote, ...prev]);
        return;
      }
    } catch (e) {
      console.error(e);
    }
    const fallback: ClinicalNote = {
      id: 'note-' + Date.now(),
      ...noteData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [fallback, ...prev]);
  };

  const handleUpdateNote = async (id: string, noteData: Partial<ClinicalNote>) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteData),
      });
      if (res.ok) {
        const updated = await res.json();
        setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
        return;
      }
    } catch (e) {
      console.error(e);
    }
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...noteData, updatedAt: new Date().toISOString() } : n)));
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleTogglePinNote = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      handleUpdateNote(id, { isPinned: !note.isPinned });
    }
  };

  // Save session & patient handler
  const handleSaveSession = async (
    sessionData: Partial<TreatmentSession>,
    patientData: Partial<Patient>
  ): Promise<TreatmentSession> => {
    // 1. Create or Find Patient
    let patientId = patientData.id;
    let serialNo = patientData.serialNo;

    const existingPatient = patients.find(
      (p) => p.phone === patientData.phone || (patientData.id && p.id === patientData.id)
    );

    if (existingPatient) {
      patientId = existingPatient.id;
      serialNo = existingPatient.serialNo;
    } else {
      const newPatientPayload = {
        name: patientData.name || 'রোগী',
        age: patientData.age || 30,
        gender: patientData.gender || 'male',
        phone: patientData.phone || '018XXXXXXXX',
        address: patientData.address || 'চাঁদপুর',
        occupation: patientData.occupation || '',
        bloodGroup: patientData.bloodGroup || 'O+',
        emergencyContact: patientData.emergencyContact,
      };

      try {
        const pRes = await fetch('/api/patients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newPatientPayload),
        });
        if (pRes.ok) {
          const createdPatient: Patient = await pRes.json();
          patientId = createdPatient.id;
          serialNo = createdPatient.serialNo;
          setPatients((prev) => [createdPatient, ...prev]);
        }
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Save Session to API
    const finalSessionPayload = {
      patientId: patientId || `pat-${Date.now()}`,
      patientName: patientData.name || 'রোগী',
      serialNo: serialNo || patients.length + 1,
      ...sessionData,
    };

    let createdSession: TreatmentSession = {
      id: `sess-${Date.now()}`,
      sessionNumber: 1,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      patientId: finalSessionPayload.patientId,
      patientName: finalSessionPayload.patientName,
      serialNo: finalSessionPayload.serialNo,
      mainComplaint: sessionData.mainComplaint || 'সাধারণ স্বাস্থ্য ও সুন্নাহ কাপিং',
      selectedProtocolName: sessionData.selectedProtocolName || 'সুন্নাহ কাপিং প্রোটোকল',
      selectedPointIds: sessionData.selectedPointIds || ['pt-1', 'pt-55'],
      cupsUsedCount: sessionData.cupsUsedCount || 2,
      cuppingTechnique: sessionData.cuppingTechnique || 'ওয়েট হিজামা',
      treatmentNotes: sessionData.treatmentNotes || '',
      patientResponse: sessionData.patientResponse || 'well_tolerated',
      aftercareInstructionsBn: sessionData.aftercareInstructionsBn || '',
      followUpDate: sessionData.followUpDate || '',
      consentSigned: true,
      therapistConfirmed: true,
      therapistName: 'মুহা. আব্দুল্লাহ',
      createdAt: new Date().toISOString(),
    };

    try {
      const sRes = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalSessionPayload),
      });
      if (sRes.ok) {
        createdSession = await sRes.json();
      }
    } catch (e) {
      console.error(e);
    }

    // Update state
    setSessions((prev) => [createdSession, ...prev]);
    fetchAllData(); // Refresh stats & followups

    return createdSession;
  };

  const handleOpenPrintModal = (session: TreatmentSession, patient?: Patient) => {
    setPrintableSession(session);
    if (patient) {
      setPrintablePatient(patient);
    } else {
      const found = patients.find((p) => p.id === session.patientId);
      setPrintablePatient(found || null);
    }
  };

  const handleUpdateFollowup = (followupId: string, data: Partial<FollowUpRecord>) => {
    setFollowups((prev) =>
      prev.map((f) => (f.id === followupId ? { ...f, ...data } : f))
    );
  };

  if (!currentUser) {
    return <LoginView onLogin={handleLogin} centerInfo={centerInfo} />;
  }

  const pendingFollowupCount = followups.filter((f) => f.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased">
      {/* Top Header */}
      <Header
        centerInfo={centerInfo}
        currentUser={currentUser}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCenterInfo={() => setIsCenterInfoOpen(true)}
        onOpenNotifications={() => setActiveTab('followups')}
        onLogout={handleLogout}
        pendingNotificationsCount={pendingFollowupCount}
        canInstallPwa={canInstallPwa}
        onInstallPwa={handleInstallPwa}
      />

      {/* Main App Layout (Desktop Sidebar + Main View) */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pendingFollowupCount={pendingFollowupCount}
        />

        {/* Dynamic View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              recentSessions={sessions}
              patients={patients}
              protocols={protocols}
              notes={notes}
              doctors={doctors}
              setActiveTab={setActiveTab}
              onOpenSearch={() => setIsSearchOpen(true)}
              onSelectPatient={(p) => {
                setActiveTab('patients');
              }}
              onPrintSession={(s) => handleOpenPrintModal(s)}
              onAddQuickNote={(title, content) =>
                handleAddNote({
                  title,
                  content,
                  category: 'patient_advice',
                  priority: 'medium',
                  color: 'purple',
                  isPinned: true,
                })
              }
              canInstallPwa={canInstallPwa}
              onInstallPwa={handleInstallPwa}
            />
          )}

          {activeTab === 'new_patient' && (
            <NewPatientWizard
              conditions={conditions}
              questions={questions}
              safetyRules={safetyRules}
              points={points}
              protocols={protocols}
              onSaveSession={handleSaveSession}
              onCancel={() => setActiveTab('dashboard')}
              onPrintReport={(s) => handleOpenPrintModal(s)}
            />
          )}

          {activeTab === 'patients' && (
            <PatientDirectory
              patients={patients}
              sessions={sessions}
              onAddNewPatient={() => setActiveTab('new_patient')}
              onSelectPatient={(p) => {
                setActiveTab('new_patient');
              }}
              onPrintSession={(s, p) => handleOpenPrintModal(s, p)}
            />
          )}

          {activeTab === 'doctors' && (
            <DoctorDirectoryView
              doctors={doctors}
              onAddDoctor={handleAddDoctor}
              onUpdateDoctor={handleUpdateDoctor}
              onDeleteDoctor={handleDeleteDoctor}
            />
          )}

          {activeTab === 'notes' && (
            <ClinicalNotesView
              notes={notes}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
              onTogglePin={handleTogglePinNote}
            />
          )}

          {activeTab === 'protocols' && (
            <ProtocolLibrary
              protocols={protocols}
              points={points}
              onSelectProtocolForSession={(proto) => {
                setActiveTab('new_patient');
              }}
            />
          )}

          {activeTab === 'sunnah' && (
            <SunnahPointsView
              points={points}
              onNavigateToBodyMap={() => setActiveTab('bodymap')}
              onSelectPoint={(pt) => {
                setActiveTab('bodymap');
              }}
            />
          )}

          {activeTab === 'bodymap' && (
            <PointsLibrary
              points={points}
              onNavigateToSunnah={() => setActiveTab('sunnah')}
            />
          )}

          {activeTab === 'followups' && (
            <FollowUpManager
              followups={followups}
              patients={patients}
              onUpdateFollowup={handleUpdateFollowup}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              centerInfo={centerInfo}
              onUpdateCenterInfo={(info) => setCenterInfo(info)}
              auditLogs={auditLogs}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMoreMenu={() => setIsCenterInfoOpen(true)}
      />

      {/* Global Categorized Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        patients={patients}
        conditions={conditions}
        protocols={protocols}
        points={points}
        sessions={sessions}
        onSelectPatient={(p) => {
          setActiveTab('patients');
        }}
        onSelectProtocol={(proto) => {
          setActiveTab('protocols');
        }}
        onSelectPoint={(pt) => {
          setActiveTab('bodymap');
        }}
      />

      {/* Center Information & Authentic Hadiths Modal */}
      <CenterInfoModal
        isOpen={isCenterInfoOpen}
        onClose={() => setIsCenterInfoOpen(false)}
        centerInfo={centerInfo}
      />

      {/* Printable Report & Prescription Modal */}
      <PrintableReportModal
        isOpen={!!printableSession}
        onClose={() => setPrintableSession(null)}
        session={printableSession}
        patient={printablePatient}
        centerInfo={centerInfo}
        points={points}
      />
    </div>
  );
}
export default App;
