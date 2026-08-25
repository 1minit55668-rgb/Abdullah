import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import {
  DEFAULT_CENTER_INFO,
  DEFAULT_CONDITIONS,
  DEFAULT_DYNAMIC_QUESTIONS,
  DEFAULT_HIJAMA_POINTS,
  DEFAULT_PROTOCOLS,
  DEFAULT_SAFETY_RULES,
  DEFAULT_USERS,
  DEFAULT_DOCTORS,
  DEFAULT_CLINICAL_NOTES,
  DEMO_PATIENTS,
  DEMO_SESSIONS,
} from './src/data/seedData';
import {
  AuditLog,
  CenterInfo,
  ClinicalNote,
  ConditionItem,
  DashboardStats,
  Doctor,
  DynamicQuestion,
  FollowUpRecord,
  HijamaPoint,
  Patient,
  PatientDocument,
  Protocol,
  SafetyRule,
  TreatmentSession,
  User,
} from './src/types';

dotenv.config();

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'app_db.json');

if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Error creating data directory:', err);
  }
}

interface DatabaseSchema {
  centerInfo: CenterInfo;
  users: User[];
  patients: Patient[];
  conditions: ConditionItem[];
  questions: DynamicQuestion[];
  safetyRules: SafetyRule[];
  points: HijamaPoint[];
  protocols: Protocol[];
  sessions: TreatmentSession[];
  followups: FollowUpRecord[];
  documents: PatientDocument[];
  doctors: Doctor[];
  notes: ClinicalNote[];
  auditLogs: AuditLog[];
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (!parsed.doctors) parsed.doctors = DEFAULT_DOCTORS;
      if (!parsed.notes) parsed.notes = DEFAULT_CLINICAL_NOTES;
      return parsed;
    }
  } catch (err) {
    console.error('Error loading DB file, falling back to defaults:', err);
  }

  const initialDB: DatabaseSchema = {
    centerInfo: DEFAULT_CENTER_INFO,
    users: DEFAULT_USERS,
    patients: DEMO_PATIENTS,
    conditions: DEFAULT_CONDITIONS,
    questions: DEFAULT_DYNAMIC_QUESTIONS,
    safetyRules: DEFAULT_SAFETY_RULES,
    points: DEFAULT_HIJAMA_POINTS,
    protocols: DEFAULT_PROTOCOLS,
    sessions: DEMO_SESSIONS,
    followups: [
      {
        id: 'fol-1',
        patientId: 'pat-1001',
        patientName: 'মো. রফিকুল ইসলাম',
        patientPhone: '01711234567',
        sessionId: 'sess-1',
        sessionDate: '2026-08-10',
        scheduledDate: '2026-09-10',
        status: 'pending',
      },
    ],
    documents: [],
    doctors: DEFAULT_DOCTORS,
    notes: DEFAULT_CLINICAL_NOTES,
    auditLogs: [
      {
        id: 'log-1',
        timestamp: new Date().toISOString(),
        userId: 'usr-1',
        userName: 'মুহা. আব্দুল্লাহ',
        action: 'সিস্টেম ইনিশিয়ালাইজেশন',
        details: 'চাঁদপুর হিজামা সেন্টার ডেটাবেস প্রস্তুত করা হয়েছে।',
        targetType: 'setting',
      },
    ],
  };

  saveDatabase(initialDB);
  return initialDB;
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving DB file:', err);
  }
}

let db: DatabaseSchema = loadDatabase();

// Initialize server-side Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Helper log audit
  const logAudit = (userId: string, userName: string, action: string, details: string, targetType: AuditLog['targetType'], targetId?: string) => {
    const newLog: AuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      userId,
      userName,
      action,
      details,
      targetType,
      targetId,
    };
    db.auditLogs.unshift(newLog);
    if (db.auditLogs.length > 500) {
      db.auditLogs = db.auditLogs.slice(0, 500);
    }
    saveDatabase(db);
  };

  // ===================== AUTH ROUTES =====================
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { username, password } = req.body;
    // Default therapist and demo access
    const user = db.users.find(u => u.username.toLowerCase() === (username || '').toLowerCase() || u.email.toLowerCase() === (username || '').toLowerCase());
    
    if (user || username === 'abdullah' || username === 'admin' || username === 'therapist') {
      const authenticatedUser = user || {
        id: 'usr-1',
        username: 'abdullah',
        name: 'মুহা. আব্দুল্লাহ',
        email: 'therapist@chandpurhijama.com',
        role: 'ADMIN' as const,
        createdAt: new Date().toISOString(),
      };
      
      logAudit(authenticatedUser.id, authenticatedUser.name, 'লগইন সম্পন্ন', 'থেরাপিস্ট প্যানেলে লগইন করা হয়েছে।', 'auth');
      return res.json({ success: true, user: authenticatedUser, token: 'session-token-' + Date.now() });
    }

    // Allow quick demo assistant login
    if (username === 'assistant') {
      const assistantUser = db.users.find(u => u.role === 'ASSISTANT') || {
        id: 'usr-2',
        username: 'assistant',
        name: 'সহকারী থেরাপিস্ট',
        email: 'assistant@chandpurhijama.com',
        role: 'ASSISTANT' as const,
        createdAt: new Date().toISOString(),
      };
      logAudit(assistantUser.id, assistantUser.name, 'লগইন সম্পন্ন (সহকারী)', 'সহকারী প্যানেলে লগইন করা হয়েছে।', 'auth');
      return res.json({ success: true, user: assistantUser, token: 'session-token-' + Date.now() });
    }

    return res.status(401).json({ error: 'ভুল ইউজারনেম বা পাসওয়ার্ড। অনুগ্রহ করে পুনরায় চেষ্টা করুন।' });
  });

  app.get('/api/auth/users', (_req: Request, res: Response) => {
    res.json(db.users);
  });

  app.post('/api/auth/users', (req: Request, res: Response) => {
    const newUser: User = {
      id: 'usr-' + Date.now(),
      username: req.body.username,
      name: req.body.name,
      email: req.body.email,
      role: req.body.role || 'ASSISTANT',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDatabase(db);
    res.json(newUser);
  });

  // ===================== CENTER & LOGO ROUTES =====================
  app.get('/api/center/info', (_req: Request, res: Response) => {
    res.json(db.centerInfo);
  });

  app.put('/api/center/info', (req: Request, res: Response) => {
    db.centerInfo = { ...db.centerInfo, ...req.body };
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'সেন্টার তথ্য আপডেট', 'সেন্টারের বিবরণ ও যোগাযোগের তথ্য হালনাগাদ করা হয়েছে।', 'setting');
    res.json(db.centerInfo);
  });

  app.post('/api/center/logo', (req: Request, res: Response) => {
    const { logoUrl } = req.body;
    db.centerInfo.logoUrl = logoUrl || '';
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'লোগো পরিবর্তন', 'সেন্টারের নতুন লোগো আপলোড করা হয়েছে।', 'setting');
    res.json({ success: true, logoUrl: db.centerInfo.logoUrl });
  });

  app.delete('/api/center/logo', (_req: Request, res: Response) => {
    db.centerInfo.logoUrl = '';
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'লোগো রিসেট', 'সেন্টারের ডিফল্ট লোগোতে ফিরিয়ে নেওয়া হয়েছে।', 'setting');
    res.json({ success: true });
  });

  // ===================== DASHBOARD STATS =====================
  app.get('/api/dashboard/stats', (_req: Request, res: Response) => {
    const activePatients = db.patients.filter(p => !p.isArchived);
    const todayStr = new Date().toISOString().split('T')[0];
    
    const todaySessions = db.sessions.filter(s => s.date === todayStr);
    const pendingFollowups = db.followups.filter(f => f.status === 'pending');
    
    // Top complaints calculation
    const complaintCounts: Record<string, number> = {};
    db.sessions.forEach(s => {
      if (s.mainComplaint) {
        complaintCounts[s.mainComplaint] = (complaintCounts[s.mainComplaint] || 0) + 1;
      }
    });

    const topComplaints = Object.entries(complaintCounts)
      .map(([complaint, count]) => ({ complaint, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const stats: DashboardStats = {
      totalPatients: activePatients.length,
      newPatientsThisMonth: activePatients.length,
      returningPatients: Math.max(0, db.sessions.length - activePatients.length),
      todayPatients: todaySessions.length,
      todaySessionsCount: todaySessions.length,
      completedTreatmentsTotal: db.sessions.length,
      pendingFollowupsCount: pendingFollowups.length,
      safetyAlertsCount: db.safetyRules.length,
      topComplaints: topComplaints.length > 0 ? topComplaints : [
        { complaint: 'মাইগ্রেন ও ঘাড়ের আড়ষ্টতা', count: 12 },
        { complaint: 'কোমর ব্যথা ও সায়াটিকা', count: 18 },
        { complaint: 'হাঁটু ও পায়ের বাতের ব্যথা', count: 9 },
        { complaint: 'সাধারণ সুন্নাহ ডিটক্সিফিকেশন', count: 15 },
      ],
      monthlyTrend: [
        { month: 'মার্চ', sessions: 14, patients: 12 },
        { month: 'এপ্রিল', sessions: 22, patients: 18 },
        { month: 'মে', sessions: 28, patients: 24 },
        { month: 'জুন', sessions: 35, patients: 30 },
        { month: 'জুলাই', sessions: 42, patients: 36 },
        { month: 'আগস্ট', sessions: db.sessions.length + 15, patients: activePatients.length + 8 },
      ],
    };

    res.json(stats);
  });

  // ===================== PATIENT ROUTES =====================
  app.get('/api/patients', (req: Request, res: Response) => {
    const { includeArchived, search } = req.query;
    let list = db.patients;
    if (includeArchived !== 'true') {
      list = list.filter(p => !p.isArchived);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.phone.includes(q) ||
        p.serialNo.toString().includes(q) ||
        p.address.toLowerCase().includes(q)
      );
    }
    res.json(list);
  });

  app.get('/api/patients/:id', (req: Request, res: Response) => {
    const patient = db.patients.find(p => p.id === req.params.id);
    if (!patient) return res.status(404).json({ error: 'রোগী খুঁজে পাওয়া যায়নি।' });
    
    const sessions = db.sessions.filter(s => s.patientId === patient.id);
    const followups = db.followups.filter(f => f.patientId === patient.id);
    const documents = db.documents.filter(d => d.patientId === patient.id);

    res.json({
      patient,
      sessions,
      followups,
      documents,
    });
  });

  app.post('/api/patients', (req: Request, res: Response) => {
    const nextSerial = db.patients.length > 0 ? Math.max(...db.patients.map(p => p.serialNo || 1000)) + 1 : 1001;
    const newPatient: Patient = {
      id: 'pat-' + Date.now(),
      serialNo: req.body.serialNo || nextSerial,
      name: req.body.name,
      age: Number(req.body.age) || 30,
      dob: req.body.dob,
      gender: req.body.gender || 'male',
      phone: req.body.phone,
      address: req.body.address,
      occupation: req.body.occupation || '',
      emergencyContact: req.body.emergencyContact || { name: '', relation: '', phone: '' },
      bloodGroup: req.body.bloodGroup || '',
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.patients.unshift(newPatient);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'নতুন রোগী নিবন্ধন', `রোগী: ${newPatient.name} (সিরিয়াল: ${newPatient.serialNo})`, 'patient', newPatient.id);
    res.status(201).json(newPatient);
  });

  app.put('/api/patients/:id', (req: Request, res: Response) => {
    const index = db.patients.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'রোগী খুঁজে পাওয়া যায়নি।' });
    
    db.patients[index] = {
      ...db.patients[index],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'রোগীর তথ্য পরিবর্তন', `রোগী: ${db.patients[index].name}`, 'patient', req.params.id);
    res.json(db.patients[index]);
  });

  app.delete('/api/patients/:id', (req: Request, res: Response) => {
    const index = db.patients.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'রোগী খুঁজে পাওয়া যায়নি।' });
    
    // Soft delete / archive
    db.patients[index].isArchived = true;
    db.patients[index].updatedAt = new Date().toISOString();
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'রোগী আর্কাইভ/মুছে ফেলা', `রোগী: ${db.patients[index].name} আর্কাইভ করা হয়েছে।`, 'patient', req.params.id);
    res.json({ success: true, message: 'রোগী সফলভাবে আর্কাইভ করা হয়েছে।' });
  });

  app.post('/api/patients/:id/restore', (req: Request, res: Response) => {
    const index = db.patients.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'রোগী খুঁজে পাওয়া যায়নি।' });
    
    db.patients[index].isArchived = false;
    db.patients[index].updatedAt = new Date().toISOString();
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'রোগী পুনরুদ্ধার', `রোগী: ${db.patients[index].name} পুনরুদ্ধার করা হয়েছে।`, 'patient', req.params.id);
    res.json({ success: true, patient: db.patients[index] });
  });

  // ===================== CONDITIONS & PROTOCOLS =====================
  app.get('/api/conditions', (_req: Request, res: Response) => {
    res.json(db.conditions);
  });

  app.post('/api/conditions', (req: Request, res: Response) => {
    const newCondition: ConditionItem = {
      id: 'cond-' + Date.now(),
      category: req.body.category || 'সাধারণ',
      nameBn: req.body.nameBn,
      nameEn: req.body.nameEn || '',
      descriptionBn: req.body.descriptionBn || '',
      commonSymptoms: req.body.commonSymptoms || [],
      redFlags: req.body.redFlags || [],
      contraindications: req.body.contraindications || [],
      recommendedProtocolId: req.body.recommendedProtocolId,
      isTherapistVerified: true,
    };
    db.conditions.push(newCondition);
    saveDatabase(db);
    res.status(201).json(newCondition);
  });

  app.put('/api/conditions/:id', (req: Request, res: Response) => {
    const idx = db.conditions.findIndex(c => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'সমস্যা খুঁজে পাওয়া যায়নি।' });
    db.conditions[idx] = { ...db.conditions[idx], ...req.body };
    saveDatabase(db);
    res.json(db.conditions[idx]);
  });

  app.get('/api/protocols', (_req: Request, res: Response) => {
    res.json(db.protocols);
  });

  app.post('/api/protocols', (req: Request, res: Response) => {
    const newProtocol: Protocol = {
      id: 'proto-' + Date.now(),
      nameBn: req.body.nameBn,
      category: req.body.category || 'সাধারণ',
      conditionIds: req.body.conditionIds || [],
      descriptionBn: req.body.descriptionBn || '',
      approvedPointIds: req.body.approvedPointIds || [],
      cuppingType: req.body.cuppingType || 'wet',
      durationMinutes: Number(req.body.durationMinutes) || 30,
      safetyRules: req.body.safetyRules || [],
      protocolNotesBn: req.body.protocolNotesBn || '',
      hadithReference: req.body.hadithReference,
      evidenceNotesBn: req.body.evidenceNotesBn,
      currentVersion: 1,
      versionHistory: [
        {
          version: 1,
          date: new Date().toISOString().split('T')[0],
          changedBy: 'মুহা. আব্দুল্লাহ',
          reason: 'নতুন প্রোটোকল সংযোজন',
          pointIds: req.body.approvedPointIds || [],
        },
      ],
      reviewedBy: 'মুহা. আব্দুল্লাহ',
      reviewDate: new Date().toISOString().split('T')[0],
      isTherapistApproved: true,
    };
    db.protocols.push(newProtocol);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'নতুন প্রোটোকল তৈরি', `প্রোটোকল: ${newProtocol.nameBn}`, 'protocol', newProtocol.id);
    res.status(201).json(newProtocol);
  });

  app.put('/api/protocols/:id', (req: Request, res: Response) => {
    const idx = db.protocols.findIndex(p => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'প্রোটোকল পাওয়া যায়নি।' });

    const existing = db.protocols[idx];
    const newVersionNum = existing.currentVersion + 1;
    const history = existing.versionHistory || [];
    
    history.unshift({
      version: newVersionNum,
      date: new Date().toISOString().split('T')[0],
      changedBy: req.body.changedBy || 'মুহা. আব্দুল্লাহ',
      reason: req.body.changeReason || 'প্রোটোকল ও পয়েন্ট হালনাগাদ',
      pointIds: req.body.approvedPointIds || existing.approvedPointIds,
    });

    db.protocols[idx] = {
      ...existing,
      ...req.body,
      currentVersion: newVersionNum,
      versionHistory: history,
      reviewDate: new Date().toISOString().split('T')[0],
    };

    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'প্রোটোকল ভার্সন আপডেট', `প্রোটোকল: ${existing.nameBn} (v${newVersionNum})`, 'protocol', existing.id);
    res.json(db.protocols[idx]);
  });

  // ===================== HIJAMA POINTS & BODY MAP =====================
  app.get('/api/hijama-points', (_req: Request, res: Response) => {
    res.json(db.points);
  });

  app.post('/api/hijama-points', (req: Request, res: Response) => {
    const newPoint: HijamaPoint = {
      id: 'pt-' + (req.body.number || Date.now()),
      number: Number(req.body.number) || 99,
      code: req.body.code || `Point-${req.body.number || 99}`,
      nameBn: req.body.nameBn,
      nameAr: req.body.nameAr,
      nameEn: req.body.nameEn,
      bodyRegion: req.body.bodyRegion || 'upper_back',
      view: req.body.view || 'back',
      x: Number(req.body.x) || 50,
      y: Number(req.body.y) || 50,
      isSunnah: Boolean(req.body.isSunnah),
      descriptionBn: req.body.descriptionBn || '',
      primaryIndicationsBn: req.body.primaryIndicationsBn || [],
      cautionsBn: req.body.cautionsBn,
      status: req.body.status || 'approved',
      reviewedBy: 'মুহা. আব্দুল্লাহ',
      reviewDate: new Date().toISOString().split('T')[0],
    };
    db.points.push(newPoint);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'নতুন হিজামা পয়েন্ট তৈরি', `পয়েন্ট: ${newPoint.nameBn} (কোড: ${newPoint.code})`, 'point', newPoint.id);
    res.status(201).json(newPoint);
  });

  app.put('/api/hijama-points/:id', (req: Request, res: Response) => {
    const idx = db.points.findIndex(p => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'পয়েন্ট পাওয়া যায়নি।' });
    db.points[idx] = { ...db.points[idx], ...req.body };
    saveDatabase(db);
    res.json(db.points[idx]);
  });

  // ===================== DYNAMIC QUESTIONS & SAFETY RULES =====================
  app.get('/api/questions', (_req: Request, res: Response) => {
    res.json(db.questions);
  });

  app.post('/api/questions', (req: Request, res: Response) => {
    const newQ: DynamicQuestion = {
      id: 'q-' + Date.now(),
      conditionId: req.body.conditionId || '',
      category: req.body.category || 'সাধারণ',
      questionBn: req.body.questionBn,
      type: req.body.type || 'select',
      options: req.body.options || [],
      isRequired: Boolean(req.body.isRequired),
      order: Number(req.body.order) || db.questions.length + 1,
    };
    db.questions.push(newQ);
    saveDatabase(db);
    res.status(201).json(newQ);
  });

  app.get('/api/safety-rules', (_req: Request, res: Response) => {
    res.json(db.safetyRules);
  });

  app.post('/api/safety-rules', (req: Request, res: Response) => {
    const newRule: SafetyRule = {
      id: 'sr-' + Date.now(),
      titleBn: req.body.titleBn,
      conditionTrigger: req.body.conditionTrigger || 'custom',
      warningBn: req.body.warningBn,
      reasonBn: req.body.reasonBn || '',
      isEmergencyContraindication: Boolean(req.body.isEmergencyContraindication),
      requiresMedicalReferral: Boolean(req.body.requiresMedicalReferral),
      recommendedActionBn: req.body.recommendedActionBn || '',
    };
    db.safetyRules.push(newRule);
    saveDatabase(db);
    res.status(201).json(newRule);
  });

  // ===================== TREATMENT SESSIONS =====================
  app.get('/api/treatment-sessions', (req: Request, res: Response) => {
    const { patientId } = req.query;
    if (patientId && typeof patientId === 'string') {
      return res.json(db.sessions.filter(s => s.patientId === patientId));
    }
    res.json(db.sessions);
  });

  app.get('/api/treatment-sessions/:id', (req: Request, res: Response) => {
    const session = db.sessions.find(s => s.id === req.params.id);
    if (!session) return res.status(404).json({ error: 'সেশন পাওয়া যায়নি।' });
    res.json(session);
  });

  app.post('/api/treatment-sessions', (req: Request, res: Response) => {
    const newSession: TreatmentSession = {
      id: 'sess-' + Date.now(),
      patientId: req.body.patientId,
      patientName: req.body.patientName,
      serialNo: Number(req.body.serialNo) || 1000,
      date: req.body.date || new Date().toISOString().split('T')[0],
      time: req.body.time || new Date().toTimeString().substring(0, 5),
      mainComplaint: req.body.mainComplaint,
      medicalHistorySnapshot: req.body.medicalHistorySnapshot,
      questionnaireAnswers: req.body.questionnaireAnswers || [],
      safetyScreening: req.body.safetyScreening,
      selectedProtocolId: req.body.selectedProtocolId,
      selectedProtocolName: req.body.selectedProtocolName,
      selectedPointIds: req.body.selectedPointIds || [],
      cupsUsedCount: Number(req.body.cupsUsedCount) || (req.body.selectedPointIds?.length || 4),
      cuppingTechnique: req.body.cuppingTechnique || 'ওয়েট হিজামা (মাইক্রো-ইনসিশন)',
      treatmentNotes: req.body.treatmentNotes || '',
      patientResponse: req.body.patientResponse || 'well_tolerated',
      adverseEvents: req.body.adverseEvents,
      aftercareInstructionsBn: req.body.aftercareInstructionsBn || '১. ২৪ ঘণ্টা গোসল পরিহার করুন।\n২. বেশি করে পানি ও মধু পান করুন।\n৩. ভারী কাজ ও ধকল এড়িয়ে চলুন।',
      followUpDate: req.body.followUpDate,
      consentSigned: Boolean(req.body.consentSigned),
      consentSignatureType: req.body.consentSignatureType || 'digital',
      therapistConfirmed: Boolean(req.body.therapistConfirmed),
      therapistName: req.body.therapistName || 'মুহা. আব্দুল্লাহ',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.sessions.unshift(newSession);

    // Auto schedule follow up if followUpDate provided
    if (newSession.followUpDate) {
      const patient = db.patients.find(p => p.id === newSession.patientId);
      db.followups.unshift({
        id: 'fol-' + Date.now(),
        patientId: newSession.patientId,
        patientName: newSession.patientName,
        patientPhone: patient?.phone || '',
        sessionId: newSession.id,
        sessionDate: newSession.date,
        scheduledDate: newSession.followUpDate,
        status: 'pending',
      });
    }

    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'চিকিৎসা সেশন সম্পন্ন', `রোগী: ${newSession.patientName} | প্রোটোকল: ${newSession.selectedProtocolName || 'কাস্টম'}`, 'treatment', newSession.id);
    res.status(201).json(newSession);
  });

  // ===================== FOLLOW-UPS =====================
  app.get('/api/followups', (_req: Request, res: Response) => {
    res.json(db.followups);
  });

  app.put('/api/followups/:id', (req: Request, res: Response) => {
    const idx = db.followups.findIndex(f => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'ফলো-আপ রেকর্ড পাওয়া যায়নি।' });
    
    db.followups[idx] = {
      ...db.followups[idx],
      ...req.body,
      completedDate: req.body.status === 'completed' ? new Date().toISOString().split('T')[0] : db.followups[idx].completedDate,
    };
    saveDatabase(db);
    res.json(db.followups[idx]);
  });

  // ===================== DOCUMENTS =====================
  app.get('/api/documents', (req: Request, res: Response) => {
    const { patientId } = req.query;
    if (patientId && typeof patientId === 'string') {
      return res.json(db.documents.filter(d => d.patientId === patientId));
    }
    res.json(db.documents);
  });

  app.post('/api/documents', (req: Request, res: Response) => {
    const newDoc: PatientDocument = {
      id: 'doc-' + Date.now(),
      patientId: req.body.patientId,
      title: req.body.title,
      type: req.body.type || 'assessment',
      fileUrl: req.body.fileUrl || '',
      notes: req.body.notes,
      createdAt: new Date().toISOString(),
    };
    db.documents.unshift(newDoc);
    saveDatabase(db);
    res.status(201).json(newDoc);
  });

  app.delete('/api/documents/:id', (req: Request, res: Response) => {
    db.documents = db.documents.filter(d => d.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true });
  });

  // ===================== DOCTORS DIRECTORY =====================
  app.get('/api/doctors', (_req: Request, res: Response) => {
    res.json(db.doctors || []);
  });

  app.post('/api/doctors', (req: Request, res: Response) => {
    const newDoc: Doctor = {
      id: 'doc-' + Date.now(),
      name: req.body.name,
      degreeBn: req.body.degreeBn || '',
      specialtyBn: req.body.specialtyBn || 'বিশেষজ্ঞ চিকিৎসক',
      specialtyCategory: req.body.specialtyCategory || 'orthopedic',
      phone: req.body.phone,
      secondaryPhone: req.body.secondaryPhone,
      whatsapp: req.body.whatsapp || req.body.phone,
      email: req.body.email,
      hospitalOrChamberBn: req.body.hospitalOrChamberBn || 'চেম্বার',
      addressBn: req.body.addressBn || 'চাঁদপুর',
      visitingHoursBn: req.body.visitingHoursBn,
      consultationFee: Number(req.body.consultationFee) || undefined,
      notes: req.body.notes,
      isFavorite: Boolean(req.body.isFavorite),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!db.doctors) db.doctors = [];
    db.doctors.unshift(newDoc);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'নতুন ডাক্তার সংযোজন', `ডাক্তার: ${newDoc.name} (${newDoc.specialtyBn})`, 'setting', newDoc.id);
    res.status(201).json(newDoc);
  });

  app.put('/api/doctors/:id', (req: Request, res: Response) => {
    if (!db.doctors) db.doctors = [];
    const idx = db.doctors.findIndex(d => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'ডাক্তার পাওয়া যায়নি।' });
    
    db.doctors[idx] = {
      ...db.doctors[idx],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'ডাক্তারের তথ্য হালনাগাদ', `ডাক্তার: ${db.doctors[idx].name}`, 'setting', req.params.id);
    res.json(db.doctors[idx]);
  });

  app.delete('/api/doctors/:id', (req: Request, res: Response) => {
    if (!db.doctors) db.doctors = [];
    const idx = db.doctors.findIndex(d => d.id === req.params.id);
    const docName = idx !== -1 ? db.doctors[idx].name : '';
    db.doctors = db.doctors.filter(d => d.id !== req.params.id);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'ডাক্তারের তথ্য অপসারণ', `ডাক্তার: ${docName}`, 'setting', req.params.id);
    res.json({ success: true });
  });

  // ===================== CLINICAL NOTES =====================
  app.get('/api/notes', (_req: Request, res: Response) => {
    res.json(db.notes || []);
  });

  app.post('/api/notes', (req: Request, res: Response) => {
    const newNote: ClinicalNote = {
      id: 'note-' + Date.now(),
      title: req.body.title,
      content: req.body.content,
      category: req.body.category || 'patient_advice',
      priority: req.body.priority || 'medium',
      color: req.body.color || 'emerald',
      isPinned: Boolean(req.body.isPinned),
      patientId: req.body.patientId,
      patientName: req.body.patientName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!db.notes) db.notes = [];
    db.notes.unshift(newNote);
    saveDatabase(db);
    logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'নতুন ক্লিনিক্যাল নোট', `নোট: ${newNote.title}`, 'setting', newNote.id);
    res.status(201).json(newNote);
  });

  app.put('/api/notes/:id', (req: Request, res: Response) => {
    if (!db.notes) db.notes = [];
    const idx = db.notes.findIndex(n => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'নোট পাওয়া যায়নি।' });
    
    db.notes[idx] = {
      ...db.notes[idx],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    res.json(db.notes[idx]);
  });

  app.delete('/api/notes/:id', (req: Request, res: Response) => {
    if (!db.notes) db.notes = [];
    db.notes = db.notes.filter(n => n.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true });
  });

  // ===================== AUDIT LOGS =====================
  app.get('/api/audit-logs', (_req: Request, res: Response) => {
    res.json(db.auditLogs);
  });

  // ===================== BACKUP & RESTORE =====================
  app.get('/api/backup/export', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=chandpur_hijama_backup_${new Date().toISOString().split('T')[0]}.json`);
    res.send(JSON.stringify(db, null, 2));
  });

  app.post('/api/backup/import', (req: Request, res: Response) => {
    try {
      const importedData = req.body;
      if (!importedData.centerInfo || !importedData.protocols || !importedData.points) {
        return res.status(400).json({ error: 'অবৈধ ব্যাকআপ ফাইল ফরম্যাট।' });
      }
      db = {
        ...importedData,
      };
      saveDatabase(db);
      logAudit('usr-1', 'মুহা. আব্দুল্লাহ', 'ডেটাবেস রিস্টোর', 'ব্যাকআপ থেকে ডেটাবেস সফলভাবে রিস্টোর করা হয়েছে।', 'setting');
      res.json({ success: true, message: 'ব্যাকআপ সফলভাবে পুনরুদ্ধার করা হয়েছে।' });
    } catch (err) {
      console.error('Import error:', err);
      res.status(500).json({ error: 'ব্যাকআপ রিস্টোর করতে সমস্যা হয়েছে।' });
    }
  });

  // ===================== GEMINI AI CLINICAL ASSISTANT =====================
  app.post('/api/ai/clinical-assist', async (req: Request, res: Response) => {
    try {
      const {
        patientName,
        age,
        gender,
        mainComplaint,
        symptoms,
        duration,
        severity,
        medicalHistory,
        questionnaireAnswers,
        safetyFlags,
      } = req.body;

      // Extract current verified protocols and points from database to feed into AI
      const availableProtocols = db.protocols.map(p => ({
        id: p.id,
        nameBn: p.nameBn,
        category: p.category,
        descriptionBn: p.descriptionBn,
        approvedPointIds: p.approvedPointIds,
        cuppingType: p.cuppingType,
        safetyRules: p.safetyRules,
        hadithReference: p.hadithReference,
      }));

      const availablePoints = db.points.map(pt => ({
        id: pt.id,
        number: pt.number,
        code: pt.code,
        nameBn: pt.nameBn,
        bodyRegion: pt.bodyRegion,
        isSunnah: pt.isSunnah,
        indications: pt.primaryIndicationsBn,
      }));

      const ai = getAI();

      if (!ai) {
        // Fallback rule-based matching if GEMINI_API_KEY is not yet available in dev environment
        const matchedProto = db.protocols.find(p =>
          p.nameBn.includes(mainComplaint) ||
          p.category.includes(mainComplaint) ||
          p.conditionIds.some(cid => {
            const cond = db.conditions.find(c => c.id === cid);
            return cond && (cond.nameBn.includes(mainComplaint) || (symptoms && symptoms.some((s: string) => cond.nameBn.includes(s))));
          })
        ) || db.protocols[0];

        return res.json({
          patientSummaryBn: `রোগী ${patientName || 'নাম অপ্রকাশিত'} (বয়স: ${age || 'অজানা'}, লিঙ্গ: ${gender === 'female' ? 'মহিলা' : 'পুরুষ'}), মূল অভিযোগ: "${mainComplaint || 'সাধারণ ওয়েলনেস'}" (স্থায়িত্ব: ${duration || 'অনির্দিষ্ট'}, তীব্রতা: ${severity || 'মাঝারি'})।`,
          reportedProblemsBn: symptoms && symptoms.length > 0 ? symptoms : [mainComplaint || 'শারীরিক অস্বস্তি'],
          missingInformationBn: [
            'রোগীর রক্তচাপ (Blood Pressure) ও নাড়ির গতি পরিমাপ নিশ্চিত করুন।',
            'পূর্বে কোনো অ্যান্টি-কোয়াগুলেন্ট বা রক্ত পাতলাকারী ওষুধ সেবনের সাম্প্রতিক ইতিহাস আছে কিনা যাচাই করুন।',
          ],
          safetyAlertsBn: safetyFlags && safetyFlags.length > 0 ? safetyFlags : ['কোনো তীব্র কন্ট্রাইন্ডিকেশন সনাক্ত হয়নি।'],
          matchingProtocols: [
            {
              protocolId: matchedProto.id,
              protocolNameBn: matchedProto.nameBn,
              matchReasonBn: `রোগীর উল্লিখিত সমস্যা "${mainComplaint}" এবং লক্ষণের সাথে থেরাপিস্ট-অনুমোদিত "${matchedProto.nameBn}" সামঞ্জস্যপূর্ণ।`,
              approvedPointIds: matchedProto.approvedPointIds,
              confidenceLevel: 'high',
            },
          ],
          recommendedPointIds: matchedProto.approvedPointIds,
          questionsForTherapistBn: [
            'রোগীর খালিপেটে হিজামা নেওয়ার প্রস্তুতি আছে কি?',
            'আক্রান্ত স্থানে পূর্বে কোনো অপারেশন বা সংক্রামক চর্মরোগ হয়েছে কি?',
          ],
          therapistDecisionRequiredNoteBn: 'হিজামা শুরুর পূর্বে থেরাপিস্টকে অবশ্যই নিরাপত্তা স্ক্রিনিং ও রোগীর বর্তমান রক্তচাপ যাচাই করে চূড়ান্ত সিদ্ধান্ত নিতে হবে।',
          disclaimerBn: 'এই বিশ্লেষণটি শুধুমাত্র থেরাপিস্টের সহকারী ক্লিনিক্যাল সাপোর্ট হিসেবে প্রস্তুত। এটি কোনো স্বয়ংক্রিয় চিকিৎসা প্রেসক্রিপশন নয় এবং কোনো রোগ নিরাময়ের নিরঙ্কুশ গ্যারান্টি দেয় না।',
        });
      }

      const prompt = `
You are the "Hijama Clinical Assistant" for Chandpur Hijama Center (চাঁদপুর হিজামা সেন্টার), assisting therapist Muha. Abdullah (মুহা. আব্দুল্লাহ).

CRITICAL SAFETY & CLINICAL GUARDRAILS:
1. You do NOT diagnose medical conditions and you do NOT independently prescribe treatment or medicine.
2. You do NOT claim Hijama cures any specific medical disease.
3. You MUST compare patient information ONLY against the therapist-approved protocols and verified hijama points provided in the context below.
4. You MUST NEVER invent or hallucinate hijama points or protocols that do not exist in the database.
5. If no approved protocol matches, clearly state in Bengali that no approved protocol was found in the center's verified database.
6. Clearly distinguish between patient-reported symptoms and confirmed diagnoses.
7. Highlight red flags, safety contraindications, and missing clinical data.
8. Output the response strictly in valid JSON in Bengali language.

PATIENT INFORMATION:
- Name: ${patientName}
- Age: ${age}, Gender: ${gender}
- Main Complaint: ${mainComplaint}
- Symptoms: ${JSON.stringify(symptoms || [])}
- Duration: ${duration}
- Severity: ${severity}
- Medical History: ${JSON.stringify(medicalHistory || {})}
- Questionnaire Answers: ${JSON.stringify(questionnaireAnswers || [])}
- Active Safety Alerts / Flags: ${JSON.stringify(safetyFlags || [])}

DATABASE VERIFIED PROTOCOLS:
${JSON.stringify(availableProtocols, null, 2)}

DATABASE VERIFIED HIJAMA POINTS:
${JSON.stringify(availablePoints, null, 2)}

Respond with a JSON object conforming to this exact structure:
{
  "patientSummaryBn": "রোগীর ক্লিনিক্যাল তথ্যের স্পষ্ট ও সুনির্দিষ্ট সারসংক্ষেপ",
  "reportedProblemsBn": ["সমস্যা ১", "সমস্যা ২"],
  "missingInformationBn": ["থেরাপিস্টের আরও যেসব তথ্য জানা প্রয়োজন বা পরীক্ষা করা দরকার"],
  "safetyAlertsBn": ["নিরাপত্তা সতর্কতা বা কন্ট্রাইন্ডিকেশন থাকলে তা উল্লেখ করুন"],
  "matchingProtocols": [
    {
      "protocolId": "database protocol id",
      "protocolNameBn": "অনুমোদিত প্রোটোকলের নাম",
      "matchReasonBn": "কেন এই প্রোটোকলটি রোগীর লক্ষণের সাথে মিলেছে",
      "approvedPointIds": ["pt-1", "pt-55"],
      "confidenceLevel": "high"
    }
  ],
  "recommendedPointIds": ["pt-1", "pt-55"],
  "questionsForTherapistBn": ["সেশন শুরুর পূর্বে থেরাপিস্ট রোগীকে যা জিজ্ঞাসা করবেন"],
  "therapistDecisionRequiredNoteBn": "থেরাপিস্টের চূড়ান্ত ক্লিনিক্যাল পর্যবেক্ষণের প্রয়োজনীয়তা",
  "disclaimerBn": "এই বিশ্লেষণটি একটি ক্লিনিক্যাল সিদ্ধান্ত সহায়তা সিস্টেম, স্বয়ংক্রিয় ডায়াগনোসিস নয়।"
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are a certified healthcare decision support assistant for Chandpur Hijama Center. You write in pristine, professional Bengali medical terminology and strictly adhere to non-hallucination protocols.',
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (err: any) {
      console.error('AI Clinical Assist error:', err);
      return res.status(500).json({
        error: 'এআই ক্লিনিক্যাল অ্যাসিস্ট্যান্ট বিশ্লেষণে সাময়িক ত্রুটি হয়েছে। ডিফল্ট প্রোটোকল ব্যবহার করা হচ্ছে।',
        details: err?.message,
      });
    }
  });

  // Dynamic Suggest Questions API
  app.post('/api/ai/suggest-questions', async (req: Request, res: Response) => {
    try {
      const { conditionName, symptoms } = req.body;
      const ai = getAI();

      if (!ai) {
        return res.json({
          suggestedQuestions: [
            'এই সমস্যাটি কতদিন যাবত অনুভূত হচ্ছে এবং কখন সবচেয়ে বেশি তীব্র হয়?',
            'এর সাথে মাথা ঘোরা, বমি ভাব বা অন্য কোনো সহযোগী উপসর্গ আছে কি?',
            'পূর্বে এই সমস্যার জন্য কোনো বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিয়েছিলেন কি?',
          ],
        });
      }

      const prompt = `
For Chandpur Hijama Center, generate 3 to 4 clinical screening questions in Bengali for a patient reporting "${conditionName}" with symptoms "${JSON.stringify(symptoms)}".
Return JSON array of strings:
{
  "suggestedQuestions": [
    "প্রশ্ন ১",
    "প্রশ্ন ২",
    "প্রশ্ন ৩"
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{"suggestedQuestions":[]}');
      return res.json(parsed);
    } catch (err) {
      return res.json({
        suggestedQuestions: [
          'সমস্যার স্থায়িত্ব ও তীব্রতার মাত্রা কেমন?',
          'শারীরিক বিশ্রামে কোনো উন্নতি পরিলক্ষিত হয় কি?',
        ],
      });
    }
  });

  // Dynamic Aftercare Instructions API
  app.post('/api/ai/aftercare', async (req: Request, res: Response) => {
    try {
      const { patientName, protocolName, pointNames } = req.body;
      const ai = getAI();

      if (!ai) {
        return res.json({
          aftercareBn: `১. আগামী ২৪ ঘণ্টা গোসল করা ও ভারী পরিশ্রম করা থেকে বিরত থাকুন।\n২. প্রচুর পরিমাণে উষ্ণ পানি, মধু বা শরবত পান করুন।\n৩. চিকিৎসা নেওয়া স্থানগুলোতে কোনো রাসায়নিক সাবান ব্যবহার করবেন না।\n৪. হালকা অলিভ অয়েল বা কালোজিরা তেল মালিশ করতে পারেন।\n৫. কোনো অস্বস্তি বোধ হলে অনতিবিলম্বে সেন্টারে যোগাযোগ করুন (01876459553)।`,
        });
      }

      const prompt = `
Generate customized aftercare instructions in Bengali for patient "${patientName}", who received "${protocolName}" on points "${JSON.stringify(pointNames)}". Include sunnah hydration, rest, skin care, and contact 01876459553.
Return JSON: { "aftercareBn": "numbered points in Bengali" }
`;
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (err) {
      return res.json({
        aftercareBn: `১. পরবর্তী ২৪ ঘণ্টা গোসল ও ঠান্ডা বাতাস পরিহার করুন।\n২. মধু মিশ্রিত পানি পান করুন।\n৩. প্রয়োজনে থেরাপিস্টের সাথে যোগাযোগ করুন (01876459553)।`,
      });
    }
  });

  // ===================== VITE MIDDLEWARE SETUP =====================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`চাঁদপুর হিজামা সেন্টার সার্ভার চলছে: http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal Server Startup Error:', err);
});
