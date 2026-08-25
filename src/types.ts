export type UserRole = 'ADMIN' | 'THERAPIST' | 'ASSISTANT' | 'VIEWER';

export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: UserRole;
  avatar?: string;
  title?: string;
  phone?: string;
  createdAt?: string;
}

export interface HadithItem {
  id: string;
  source: string;
  hadithNumber?: string;
  chapterBn?: string;
  arabicText?: string;
  bengaliTranslation: string;
  narrator?: string;
  pointIds?: string[];
  pointNumbers?: number[];
  indicatedConditionsBn?: string[];
  verificationStatus: 'verified' | 'authentic' | 'reviewed';
}

export interface CenterInfo {
  name: string;
  therapistName: string;
  therapistTitle: string;
  therapistQualifications: string;
  therapistPhotoUrl?: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  address: string;
  logoUrl: string;
  aboutHijama: string;
  religiousImportance: string;
  services: string[];
  hadiths: HadithItem[];
}

export type Gender = 'male' | 'female' | 'other';

export interface Patient {
  id: string;
  serialNo: number;
  name: string;
  age: number;
  dob?: string;
  gender: Gender;
  phone: string;
  address: string;
  occupation: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  bloodGroup?: string;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalHistory {
  mainComplaint: string;
  symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical'; // mild=মৃদু, moderate=মাঝারি, severe=তীব্র, critical=অতিমাত্রায় তীব্র
  patientReportedConditions: string[];
  clinicianConfirmedDiagnoses: string[];
  therapistObservations: string;
  currentMedications: string;
  knownAllergies: string;
  previousSurgeries: string;
  chronicConditions: string[];
  previousHijamaHistory: {
    hadHijamaBefore: boolean;
    lastHijamaDate?: string;
    experienceNotes?: string;
    adverseReactions?: string;
  };
  lifestyle: {
    sleepQuality: 'poor' | 'fair' | 'good' | 'excellent';
    stressLevel: 'low' | 'moderate' | 'high';
    physicalActivity: 'sedentary' | 'light' | 'moderate' | 'active';
    waterIntakeLiters?: number;
    dietaryHabits?: string;
  };
  systemReviews: {
    cardiovascular?: boolean;
    respiratory?: boolean;
    neurological?: boolean;
    musculoskeletal?: boolean;
    digestive?: boolean;
    skin?: boolean;
    bleedingDisorders?: boolean;
    faintingHistory?: boolean;
    isPregnant?: boolean;
  };
}

export type BodyView = 'back' | 'front' | 'left' | 'right' | 'head' | 'arms' | 'legs';
export type PointStatus = 'approved' | 'review' | 'avoid' | 'inactive';

export interface HijamaPoint {
  id: string;
  number: number;
  code: string; // e.g. "P1", "P55", "Sunnah-1"
  nameBn: string;
  nameAr?: string;
  nameEn?: string;
  bodyRegion: 'head' | 'neck' | 'upper_back' | 'lower_back' | 'chest' | 'abdomen' | 'groin' | 'arm' | 'leg' | 'foot' | 'gluteal';
  view: BodyView;
  x: number; // percentage 0-100 on anatomical canvas
  y: number; // percentage 0-100 on anatomical canvas
  isSunnah: boolean;
  descriptionBn: string;
  primaryIndicationsBn: string[];
  hadithReferenceBn?: string;
  cautionsBn?: string;
  status: PointStatus;
  reviewedBy: string;
  reviewDate: string;
}

export interface AIDiagnosisRequest {
  symptomQuery: string;
  patientAge?: number;
  patientGender?: string;
  duration?: string;
  severity?: string;
  medicalHistoryText?: string;
}

export interface AIDiagnosisResponse {
  diseaseNameBn: string;
  diseaseNameEn?: string;
  categoryBn: string;
  clinicalSummaryBn: string;
  suggestedPrimaryPointIds: string[];
  suggestedPrimaryPoints: Array<{
    number: number;
    nameBn: string;
    nameAr?: string;
    region: string;
    reasonBn: string;
    isSunnah: boolean;
  }>;
  suggestedSecondaryPointIds: string[];
  cuppingTechniqueBn: string;
  recommendedCupsCount: number;
  sunnahImportanceBn?: string;
  warningsAndContraindicationsBn: string[];
  dietAndAftercareAdviceBn: string[];
}

export interface ConditionItem {
  id: string;
  category: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  commonSymptoms: string[];
  redFlags: string[];
  contraindications: string[];
  recommendedProtocolId?: string;
  isTherapistVerified: boolean;
}

export interface DynamicQuestion {
  id: string;
  conditionId: string;
  category: string;
  questionBn: string;
  type: 'text' | 'select' | 'boolean' | 'scale' | 'multiselect';
  options?: string[];
  isRequired: boolean;
  order: number;
}

export interface SafetyRule {
  id: string;
  titleBn: string;
  conditionTrigger: string;
  warningBn: string;
  reasonBn: string;
  isEmergencyContraindication: boolean;
  requiresMedicalReferral: boolean;
  recommendedActionBn: string;
}

export interface ProtocolVersion {
  version: number;
  date: string;
  changedBy: string;
  reason: string;
  pointIds: string[];
}

export interface Protocol {
  id: string;
  nameBn: string;
  category: string;
  conditionIds: string[];
  descriptionBn: string;
  approvedPointIds: string[];
  cuppingType: 'dry' | 'wet' | 'massage' | 'flash' | 'combined'; // ড্রাই, ওয়েট, ম্যাসেজ
  durationMinutes: number;
  safetyRules: string[];
  protocolNotesBn: string;
  hadithReference?: string;
  evidenceNotesBn?: string;
  currentVersion: number;
  versionHistory: ProtocolVersion[];
  reviewedBy: string;
  reviewDate: string;
  isTherapistApproved: boolean;
}

export interface QuestionnaireAnswer {
  questionId: string;
  questionBn: string;
  answer: string | string[] | boolean | number;
}

export interface SafetyScreeningResult {
  hasWarnings: boolean;
  triggeredRules: Array<{
    ruleId: string;
    titleBn: string;
    warningBn: string;
    isSevere: boolean;
    actionBn: string;
  }>;
  therapistCleared: boolean;
  clearanceNotes?: string;
}

export interface AIAnalysisResult {
  patientSummaryBn: string;
  reportedProblemsBn: string[];
  missingInformationBn: string[];
  safetyAlertsBn: string[];
  matchingProtocols: Array<{
    protocolId: string;
    protocolNameBn: string;
    matchReasonBn: string;
    approvedPointIds: string[];
    confidenceLevel: 'high' | 'medium' | 'low';
  }>;
  recommendedPointIds: string[];
  questionsForTherapistBn: string[];
  therapistDecisionRequiredNoteBn: string;
  disclaimerBn: string;
}

export interface TreatmentSession {
  id: string;
  patientId: string;
  patientName: string;
  serialNo: number;
  sessionNumber?: number;
  date: string;
  time: string;
  mainComplaint: string;
  medicalHistorySnapshot?: MedicalHistory;
  questionnaireAnswers?: QuestionnaireAnswer[];
  safetyScreening?: SafetyScreeningResult;
  selectedProtocolId?: string;
  selectedProtocolName?: string;
  selectedPointIds: string[];
  cupsUsedCount: number;
  cuppingTechnique: string;
  treatmentNotes: string;
  patientResponse: 'well_tolerated' | 'mild_dizziness' | 'instant_relief' | 'uncomfortable';
  adverseEvents?: string;
  aftercareInstructionsBn: string;
  followUpDate?: string;
  consentSigned: boolean;
  consentSignatureType?: 'digital' | 'verbal_recorded' | 'paper_form';
  therapistConfirmed: boolean;
  therapistName: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FollowUpRecord {
  id: string;
  patientId: string;
  patientName: string;
  phone?: string;
  patientPhone?: string;
  dueDate?: string;
  sessionId?: string;
  sessionDate?: string;
  scheduledDate?: string;
  status: 'pending' | 'completed' | 'cancelled' | 'rescheduled';
  completedDate?: string;
  improvementScore?: number; // 0 to 10
  patientFeedback?: string;
  patientFeedbackBn?: string;
  callNotes?: string;
  anyAdverseEffectsBn?: string;
  nextStepRecommendationBn?: string;
  therapistNotes?: string;
  createdAt?: string;
}

export interface PatientDocument {
  id: string;
  patientId: string;
  title: string;
  type: 'assessment' | 'treatment_report' | 'consent' | 'referral' | 'photo' | 'lab_report' | 'other';
  fileUrl: string;
  notes?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  action: string;
  details: string;
  targetType?: 'patient' | 'treatment' | 'protocol' | 'point' | 'setting' | 'auth';
  targetId?: string;
}

export type SystemAuditLog = AuditLog;

export interface DashboardStats {
  totalPatients: number;
  newPatientsThisMonth: number;
  returningPatients: number;
  todayPatients?: number;
  todayPatientsCount?: number;
  todaySessionsCount: number;
  completedTreatmentsTotal: number;
  pendingFollowupsCount: number;
  safetyAlertsCount: number;
  topComplaints: Array<{ complaint: string; count: number }>;
  monthlyTrend?: Array<{ month: string; sessions: number; patients: number }>;
}

export interface Doctor {
  id: string;
  name: string;
  degreeBn: string;
  specialtyBn: string;
  specialtyCategory: 'orthopedic' | 'neuro' | 'medicine' | 'surgery' | 'unani_ayurvedic' | 'cardiology' | 'dermatology' | 'general' | 'other';
  phone: string;
  secondaryPhone?: string;
  whatsapp?: string;
  email?: string;
  hospitalOrChamberBn: string;
  addressBn: string;
  visitingHoursBn?: string;
  consultationFee?: number;
  notes?: string;
  isFavorite?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClinicalNote {
  id: string;
  title: string;
  content: string;
  category: 'urgent' | 'patient_advice' | 'herbal_med' | 'center_duty' | 'sunnah_tips' | 'general';
  priority: 'high' | 'medium' | 'low';
  color: 'emerald' | 'amber' | 'blue' | 'purple' | 'rose' | 'slate';
  isPinned: boolean;
  patientId?: string;
  patientName?: string;
  createdAt: string;
  updatedAt: string;
}
