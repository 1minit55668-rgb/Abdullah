import React, { useState } from 'react';
import {
  User,
  Activity,
  ShieldAlert,
  Sparkles,
  MapPin,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  FileText,
  Clock,
  Heart,
  Save,
  Printer,
  HelpCircle,
  Stethoscope,
  Info
} from 'lucide-react';
import {
  AIAnalysisResult,
  ConditionItem,
  DynamicQuestion,
  Gender,
  HijamaPoint,
  MedicalHistory,
  Patient,
  Protocol,
  QuestionnaireAnswer,
  SafetyRule,
  SafetyScreeningResult,
  TreatmentSession
} from '../../types';
import { BodyMap } from '../bodymap/BodyMap';

interface NewPatientWizardProps {
  conditions: ConditionItem[];
  questions: DynamicQuestion[];
  safetyRules: SafetyRule[];
  points: HijamaPoint[];
  protocols: Protocol[];
  onSaveSession: (sessionData: Partial<TreatmentSession>, patientData: Partial<Patient>) => Promise<TreatmentSession>;
  onCancel: () => void;
  onPrintReport: (session: TreatmentSession) => void;
}

export const NewPatientWizard: React.FC<NewPatientWizardProps> = ({
  conditions,
  questions,
  safetyRules,
  points,
  protocols,
  onSaveSession,
  onCancel,
  onPrintReport,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);

  // Step 1: Basic Info
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>(35);
  const [gender, setGender] = useState<Gender>('male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('চাঁদপুর');
  const [occupation, setOccupation] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [emergencyContact, setEmergencyContact] = useState({
    name: '',
    relation: '',
    phone: '',
  });

  // Step 2: Main Complaint & Health
  const [selectedConditionId, setSelectedConditionId] = useState<string>('cond-1');
  const [mainComplaint, setMainComplaint] = useState('মাইগ্রেন ও ক্রনিক মাথাব্যথা');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['একপাশের তীব্র ব্যথা', 'আলো/শব্দে বিরক্তি']);
  const [duration, setDuration] = useState('২ বছর ধরে');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe' | 'critical'>('severe');
  const [currentMedications, setCurrentMedications] = useState('');
  const [knownAllergies, setKnownAllergies] = useState('');
  const [chronicConditions, setChronicConditions] = useState<string[]>([]);
  const [hadHijamaBefore, setHadHijamaBefore] = useState(true);
  const [lastHijamaDate, setLastHijamaDate] = useState('2025-10-01');

  // Step 3: Medical History & Red flags checklist
  const [bleedingDisorders, setBleedingDisorders] = useState(false);
  const [takingBloodThinners, setTakingBloodThinners] = useState(false);
  const [isPregnant, setIsPregnant] = useState(false);
  const [hasSkinLesions, setHasSkinLesions] = useState(false);
  const [faintingHistory, setFaintingHistory] = useState(false);
  const [acuteFever, setAcuteFever] = useState(false);
  const [cardiacPacemaker, setCardiacPacemaker] = useState(false);
  const [therapistObservation, setTherapistObservation] = useState('রোগীর ঘাড়ের প্যারাভার্টিব্রাল পেশি আড়ষ্ট। নাড়ি ও রক্তচাপ স্বাভাবিক।');

  // Step 4: Questionnaire answers
  const [answers, setAnswers] = useState<Record<string, any>>({
    'q-1': 'ডান পাশে বেশি',
    'q-2': 8,
  });

  // Step 5: Safety Screening
  const [safetyCleared, setSafetyCleared] = useState(false);
  const [safetyClearanceNotes, setSafetyClearanceNotes] = useState('সকল ভাইটালস ও কন্ট্রাইন্ডিকেশন যাচাই করে থেরাপিউটিক অনুমোদন দেওয়া হলো।');

  // Step 6: Protocol selection
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>('proto-1');
  const [selectedPointIds, setSelectedPointIds] = useState<string[]>(['pt-1', 'pt-55', 'pt-43', 'pt-44', 'pt-32']);
  const [cuppingTechnique, setCuppingTechnique] = useState('ওয়েট হিজামা (মাইক্রো-ইনসিশন)');
  const [cupsUsedCount, setCupsUsedCount] = useState<number>(5);

  // Step 8: Confirmation & Treatment Notes
  const [treatmentNotes, setTreatmentNotes] = useState('সুন্নাহ অনুযায়ী আল-কাহিল ও আল-আখদাঈনে মাইক্রো-ইনসিশন প্রয়োগ করা হয়েছে। বিষাক্ত রক্ত নির্গমন সন্তোষজনক।');
  const [patientResponse, setPatientResponse] = useState<'well_tolerated' | 'mild_dizziness' | 'instant_relief' | 'uncomfortable'>('instant_relief');
  const [aftercareInstructions, setAftercareInstructions] = useState(
    '১. আগামী ২৪ ঘণ্টা গোসল বা চিকিৎসা স্থান ভেজানো পরিহার করুন।\n২. প্রচুর উষ্ণ পানি, মধু বা শরবত পান করুন।\n৩. ভারী কাজ ও ধকল এড়িয়ে চলুন।\n৪. পয়েন্টে অলিভ অয়েল বা কালোজিরা তেল হালকা ব্যবহার করতে পারেন।'
  );
  const [followUpDate, setFollowUpDate] = useState('2026-09-24');
  const [consentConfirmed, setConsentConfirmed] = useState(true);
  const [therapistCheck1, setTherapistCheck1] = useState(true);
  const [therapistCheck2, setTherapistCheck2] = useState(true);
  const [therapistCheck3, setTherapistCheck3] = useState(true);
  const [therapistCheck4, setTherapistCheck4] = useState(true);

  // Auto trigger AI Clinical Assist on step 6
  const triggerAiAnalysis = async () => {
    setIsAiLoading(true);
    try {
      const activeSafetyFlags = [];
      if (bleedingDisorders) activeSafetyFlags.push('ব্লিডিং ডিসঅর্ডার বা জমাট বাঁধার সমস্যা');
      if (takingBloodThinners) activeSafetyFlags.push('রক্ত পাতলা করার ওষুধ সেবন');
      if (isPregnant) activeSafetyFlags.push('গর্ভাবস্থা');
      if (hasSkinLesions) activeSafetyFlags.push('ত্বকে সক্রিয় ক্ষত বা ইনফেকশন');

      const response = await fetch('/api/ai/clinical-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: name,
          age,
          gender,
          mainComplaint,
          symptoms: selectedSymptoms,
          duration,
          severity,
          medicalHistory: {
            currentMedications,
            knownAllergies,
            chronicConditions,
            hadHijamaBefore,
            systemReviews: {
              bleedingDisorders,
              takingBloodThinners,
              isPregnant,
              hasSkinLesions,
            },
          },
          questionnaireAnswers: answers,
          safetyFlags: activeSafetyFlags,
        }),
      });

      const data: AIAnalysisResult = await response.json();
      setAiResult(data);

      // Auto select matching protocol if returned
      if (data.matchingProtocols && data.matchingProtocols.length > 0) {
        const bestMatch = data.matchingProtocols[0];
        setSelectedProtocolId(bestMatch.protocolId);
        if (bestMatch.approvedPointIds && bestMatch.approvedPointIds.length > 0) {
          setSelectedPointIds(bestMatch.approvedPointIds);
          setCupsUsedCount(bestMatch.approvedPointIds.length);
        }
      }
    } catch (err) {
      console.error('Error fetching AI assist:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Handlers
  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!name.trim()) {
        alert('অনুগ্রহ করে রোগীর নাম প্রদান করুন।');
        return;
      }
      if (!phone.trim()) {
        alert('অনুগ্রহ করে মোবাইল নম্বর প্রদান করুন।');
        return;
      }
    }

    if (currentStep === 5) {
      // Trigger AI assist when moving to step 6
      triggerAiAnalysis();
    }

    setCurrentStep((prev) => Math.min(8, prev + 1));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleTogglePoint = (pointId: string) => {
    if (selectedPointIds.includes(pointId)) {
      const updated = selectedPointIds.filter((id) => id !== pointId);
      setSelectedPointIds(updated);
      setCupsUsedCount(updated.length);
    } else {
      const updated = [...selectedPointIds, pointId];
      setSelectedPointIds(updated);
      setCupsUsedCount(updated.length);
    }
  };

  const handleSaveComplete = async () => {
    if (!therapistCheck1 || !therapistCheck2 || !therapistCheck3 || !therapistCheck4) {
      alert('সেশন সম্পন্ন করার পূর্বে থেরাপিস্টের সমস্ত তথ্য যাচাইকরণ বক্সে টিক দিন।');
      return;
    }

    setIsSubmitting(true);
    try {
      const medicalHistorySnapshot: MedicalHistory = {
        mainComplaint,
        symptoms: selectedSymptoms,
        duration,
        severity,
        patientReportedConditions: [mainComplaint],
        clinicianConfirmedDiagnoses: [],
        therapistObservations: therapistObservation,
        currentMedications,
        knownAllergies,
        previousSurgeries: '',
        chronicConditions,
        previousHijamaHistory: {
          hadHijamaBefore,
          lastHijamaDate,
        },
        lifestyle: {
          sleepQuality: 'fair',
          stressLevel: 'moderate',
          physicalActivity: 'moderate',
        },
        systemReviews: {
          bleedingDisorders,
          isPregnant,
          skin: hasSkinLesions,
          faintingHistory,
        },
      };

      const safetyScreening: SafetyScreeningResult = {
        hasWarnings: bleedingDisorders || takingBloodThinners || isPregnant || hasSkinLesions,
        triggeredRules: [],
        therapistCleared: true,
        clearanceNotes: safetyClearanceNotes,
      };

      const selectedProto = protocols.find((p) => p.id === selectedProtocolId);

      const savedSession = await onSaveSession(
        {
          mainComplaint,
          medicalHistorySnapshot,
          questionnaireAnswers: Object.entries(answers).map(([qId, val]) => {
            const qObj = questions.find((q) => q.id === qId);
            return {
              questionId: qId,
              questionBn: qObj?.questionBn || qId,
              answer: val,
            };
          }),
          safetyScreening,
          selectedProtocolId,
          selectedProtocolName: selectedProto?.nameBn || mainComplaint,
          selectedPointIds,
          cupsUsedCount,
          cuppingTechnique,
          treatmentNotes,
          patientResponse,
          aftercareInstructionsBn: aftercareInstructions,
          followUpDate,
          consentSigned: consentConfirmed,
          therapistConfirmed: true,
          therapistName: 'মুহা. আব্দুল্লাহ',
        },
        {
          name,
          age: Number(age) || 30,
          gender,
          phone,
          address,
          occupation,
          bloodGroup,
          emergencyContact,
        }
      );

      // Auto open print report
      onPrintReport(savedSession);
    } catch (err) {
      console.error('Save error:', err);
      alert('সেশন সংরক্ষণ করতে ত্রুটি হয়েছে। পুনরায় চেষ্টা করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step names in Bengali
  const steps = [
    '১. প্রাথমিক তথ্য',
    '২. মূল সমস্যা',
    '৩. ইতিহাস',
    '৪. প্রশ্নমালা',
    '৫. স্ক্রিনিং',
    '৬. এআই সহায়তা',
    '৭. পয়েন্ট ম্যাপ',
    '৮. নিশ্চিতকরণ',
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px] animate-in fade-in duration-150">
      {/* Wizard Step Progress Header */}
      <div className="bg-slate-50 border-b border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
              {currentStep}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                নতুন রোগী ক্লিনিক্যাল মূল্যায়ন ও হিজামা সেশন
              </h2>
              <p className="text-xs text-slate-500">
                ধাপ {currentStep} অব ৮: {steps[currentStep - 1]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        </div>

        {/* Step Indicator Pills */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {steps.map((st, i) => (
            <div
              key={i}
              onClick={() => {
                if (i + 1 < currentStep) setCurrentStep(i + 1);
              }}
              className={`text-center py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors truncate cursor-pointer ${
                currentStep === i + 1
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : currentStep > i + 1
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200/70 text-slate-500'
              }`}
            >
              {st}
            </div>
          ))}
        </div>
      </div>

      {/* Step Contents */}
      <div className="p-6 flex-1 overflow-y-auto">
        {/* ================= STEP 1: Basic Information ================= */}
        {currentStep === 1 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-600" />
                রোগীর ব্যক্তিগত ও যোগাযোগের বিবরণ
              </h3>
              <p className="text-xs text-slate-500">
                রোগীর সঠিক নাম, বয়স, মোবাইল নম্বর ও ঠিকানা পূরণ করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  রোগীর পুরো নাম *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="উদা: মো. আব্দুল করিম"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="018XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  বয়স (বছর) *
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                  placeholder="৩৫"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  লিঙ্গ *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      gender === 'male'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    পুরুষ
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      gender === 'female'
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    মহিলা
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="রঘুনাথপুর, চাঁদপুর সদর"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  পেশা
                </label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="উদা: শিক্ষক / ব্যবসায়ী / গৃহিণী"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  রক্তের গ্রুপ
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div className="sm:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  জরুরি যোগাযোগ (ঐচ্ছিক)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={emergencyContact.name}
                    onChange={(e) => setEmergencyContact({ ...emergencyContact, name: e.target.value })}
                    placeholder="যোগাযোগকারীর নাম"
                    className="px-3 py-2 bg-white rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={emergencyContact.relation}
                    onChange={(e) => setEmergencyContact({ ...emergencyContact, relation: e.target.value })}
                    placeholder="সম্পর্ক (স্ত্রী/ভাই/ছেলে)"
                    className="px-3 py-2 bg-white rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="tel"
                    value={emergencyContact.phone}
                    onChange={(e) => setEmergencyContact({ ...emergencyContact, phone: e.target.value })}
                    placeholder="মোবাইল নম্বর"
                    className="px-3 py-2 bg-white rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: Main Complaint & Symptoms ================= */}
        {currentStep === 2 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600" />
                প্রধান সমস্যা, লক্ষণ ও সময়কাল
              </h3>
              <p className="text-xs text-slate-500">
                রোগীর মুখে বর্ণিত সমস্যা এবং প্রাথমিক পর্যবেক্ষণসমূহ নির্বাচন করুন।
              </p>
            </div>

            {/* Predefined condition templates */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                সমস্যার সাধারণ ক্যাটাগরি বেছে নিন:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {conditions.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedConditionId(c.id);
                      setMainComplaint(c.nameBn);
                      setSelectedSymptoms(c.commonSymptoms);
                    }}
                    className={`p-3 rounded-xl text-left border text-xs transition-all cursor-pointer ${
                      selectedConditionId === c.id
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-semibold">{c.nameBn}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{c.category}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  প্রধান অভিযোগের বিস্তারিত বিবরণ
                </label>
                <input
                  type="text"
                  value={mainComplaint}
                  onChange={(e) => setMainComplaint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    স্থায়িত্ব / কতদিন ধরে সমস্যা?
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="উদা: ৬ মাস ধরে / ৩ বছর ধরে"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    তীব্রতার মাত্রা
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  >
                    <option value="mild">মৃদু (Mild)</option>
                    <option value="moderate">মাঝারি (Moderate)</option>
                    <option value="severe">তীব্র (Severe)</option>
                    <option value="critical">অতিমাত্রায় তীব্র (Critical)</option>
                  </select>
                </div>
              </div>

              {/* Previous Hijama History */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  পূর্বে হিজামা গ্রহণের ইতিহাস
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={hadHijamaBefore}
                      onChange={() => setHadHijamaBefore(true)}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>হ্যাঁ, পূর্বে হিজামা নিয়েছেন</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={!hadHijamaBefore}
                      onChange={() => setHadHijamaBefore(false)}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>না, এই প্রথম হিজামা নিচ্ছেন</span>
                  </label>
                </div>

                {hadHijamaBefore && (
                  <div className="pt-2">
                    <label className="block text-xs text-slate-500 mb-1">
                      সর্বশেষ হিজামা গ্রহণের আনুমানিক তারিখ
                    </label>
                    <input
                      type="date"
                      value={lastHijamaDate}
                      onChange={(e) => setLastHijamaDate(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 3: Structured Medical History & Review of Systems ================= */}
        {currentStep === 3 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-emerald-600" />
                মেডিকেল হিস্ট্রি ও সিস্টেম রিভিউ
              </h3>
              <p className="text-xs text-slate-500">
                ওষুধ সেবন, এলার্জি ও অন্যান্য শারীরিক রোগ সম্পর্কিত তথ্য।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  বর্তমান নিয়মিত সেবনকৃত ওষুধ
                </label>
                <textarea
                  rows={3}
                  value={currentMedications}
                  onChange={(e) => setCurrentMedications(e.target.value)}
                  placeholder="উদা: প্রেশারের ওষুধ, ডায়াবেটিসের ওষুধ, পেইনকিলার ইত্যাদি..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  জানা কোনো এলার্জি আছে কি?
                </label>
                <textarea
                  rows={3}
                  value={knownAllergies}
                  onChange={(e) => setKnownAllergies(e.target.value)}
                  placeholder="উদা: কোনো নির্দিষ্ট খাবার, ধুলোবালি বা ওষুধে এলার্জি..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Important Clinical Screening Checklist */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                ক্লিনিক্যাল হিস্ট্রি চেকলিস্ট (প্রযোজ্য ক্ষেত্রে টিক দিন)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bleedingDisorders}
                    onChange={(e) => setBleedingDisorders(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>রক্ত জমাট না বাঁধার সমস্যা / ব্লিডিং ডিসঅর্ডার</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={takingBloodThinners}
                    onChange={(e) => setTakingBloodThinners(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>রক্ত পাতলা করার ওষুধ (Aspirin/Warfarin)</span>
                </label>

                {gender === 'female' && (
                  <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPregnant}
                      onChange={(e) => setIsPregnant(e.target.checked)}
                      className="rounded text-emerald-600"
                    />
                    <span>গর্ভাবস্থা (বিশেষত তলপেট ও কোমরের জন্য)</span>
                  </label>
                )}

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasSkinLesions}
                    onChange={(e) => setHasSkinLesions(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>চিকিৎসার স্থানে চর্মরোগ বা সংক্রামক ক্ষত</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={faintingHistory}
                    onChange={(e) => setFaintingHistory(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>রক্ত দেখলে বা ইনজেকশনে মাথা ঘুরে পড়ে যাওয়ার ইতিহাস</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cardiacPacemaker}
                    onChange={(e) => setCardiacPacemaker(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>বুকে পেসমেকার বা কৃত্রিম হার্ট ডিভাইস</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                থেরাপিস্টের প্রাথমিক শারীরিক পর্যবেক্ষণ
              </label>
              <textarea
                rows={2}
                value={therapistObservation}
                onChange={(e) => setTherapistObservation(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              />
            </div>
          </div>
        )}

        {/* ================= STEP 4: Dynamic Smart Questionnaire ================= */}
        {currentStep === 4 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-600" />
                ডায়নামিক স্মার্ট প্রশ্নাবলী (Smart Questionnaire)
              </h3>
              <p className="text-xs text-slate-500">
                নির্বাচিত সমস্যা ({mainComplaint}) অনুযায়ী স্বয়ংক্রিয়ভাবে প্রস্তুতকৃত প্রশ্নসমূহ।
              </p>
            </div>

            <div className="space-y-4">
              {questions
                .filter((q) => !q.conditionId || q.conditionId === selectedConditionId)
                .map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold text-slate-900">
                        {q.questionBn} {q.isRequired && <span className="text-rose-500">*</span>}
                      </label>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {q.category}
                      </span>
                    </div>

                    {/* Render input depending on question type */}
                    {q.type === 'select' && q.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                            className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                              answers[q.id] === opt
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900 font-bold'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {q.type === 'scale' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>১ (মৃদু)</span>
                          <span className="font-bold text-emerald-700 text-sm">
                            বর্তমান মাত্রা: {answers[q.id] || 5}
                          </span>
                          <span>১০ (চরম অসহ্য)</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={answers[q.id] || 5}
                          onChange={(e) =>
                            setAnswers({ ...answers, [q.id]: Number(e.target.value) })
                          }
                          className="w-full accent-emerald-600"
                        />
                      </div>
                    )}

                    {q.type === 'boolean' && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setAnswers({ ...answers, [q.id]: true })}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                            answers[q.id] === true
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          হ্যাঁ
                        </button>
                        <button
                          type="button"
                          onClick={() => setAnswers({ ...answers, [q.id]: false })}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                            answers[q.id] === false
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          না
                        </button>
                      </div>
                    )}

                    {q.type === 'text' && (
                      <input
                        type="text"
                        value={answers[q.id] || ''}
                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                        placeholder="আপনার উত্তর লিখুন..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ================= STEP 5: Safety Screening & Red Flags ================= */}
        {currentStep === 5 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                নিরাপত্তা স্ক্রিনিং ও রেড ফ্ল্যাগ নিরীক্ষা (Safety Screening)
              </h3>
              <p className="text-xs text-slate-500">
                কন্ট্রাইন্ডিকেশন ও লাল সতর্কসংকেত যাচাই করে থেরাপিস্টের ক্লিয়ারেন্স প্রদান।
              </p>
            </div>

            {/* Warning Banners if any conditions flagged */}
            {(bleedingDisorders || takingBloodThinners || isPregnant || hasSkinLesions || cardiacPacemaker) ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3 text-rose-950">
                <div className="flex items-center gap-2 font-bold text-rose-900 text-sm">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <span>⚠ নিরাপত্তা সতর্কতা (Clinical Caution Triggered)</span>
                </div>
                <ul className="text-xs space-y-1.5 list-disc list-inside text-rose-800">
                  {bleedingDisorders && (
                    <li>
                      <strong>ব্লিডিং ডিসঅর্ডার:</strong> মাইক্রো-ইনসিশন ওয়েট হিজামা সম্পূর্ণ পরিহার করুন।
                    </li>
                  )}
                  {takingBloodThinners && (
                    <li>
                      <strong>অ্যান্টিকোয়াগুলেন্ট ওষুধ:</strong> দীর্ঘস্থায়ী রক্তক্ষরণের ঝুঁকি থাকলে রক্তমোক্ষণ সীমিত রাখুন।
                    </li>
                  )}
                  {isPregnant && (
                    <li>
                      <strong>গর্ভাবস্থা:</strong> পেট ও লাম্বার কোমর অঞ্চলে কাপিং সম্পূর্ণরূপে নিষিদ্ধ।
                    </li>
                  )}
                  {hasSkinLesions && (
                    <li>
                      <strong>ত্বকের সংক্রমণ:</strong> আক্রান্ত ক্ষতস্থানে সরাসরি কাপ বসানো যাবে না।
                    </li>
                  )}
                  {cardiacPacemaker && (
                    <li>
                      <strong>পেসমেকার:</strong> বুকের ওপর কাপিং পরিহার করুন।
                    </li>
                  )}
                </ul>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-950 text-xs">
                <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-bold text-emerald-900 text-sm">
                    কোনো তীব্র কন্ট্রাইন্ডিকেশন সনাক্ত হয়নি
                  </div>
                  <p className="text-emerald-800 mt-0.5">
                    রোগী হিজামা ও কাপিং থেরাপির সাধারণ সুন্নাহ প্রোটোকল গ্রহণের জন্য উপযুক্ত।
                  </p>
                </div>
              </div>
            )}

            {/* Clearance Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                থেরাপিস্টের ক্লিনিক্যাল ক্লিয়ারেন্স ও সিদ্ধান্ত নোট
              </label>
              <textarea
                rows={3}
                value={safetyClearanceNotes}
                onChange={(e) => setSafetyClearanceNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 bg-white"
              />
            </div>
          </div>
        )}

        {/* ================= STEP 6: AI Clinical Assistant & Protocol Matching ================= */}
        {currentStep === 6 && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  এআই ক্লিনিক্যাল অ্যাসিস্ট্যান্ট ও প্রোটোকল পর্যালোচনা
                </h3>
                <p className="text-xs text-slate-500">
                  সংগৃহীত তথ্য বিশ্লেষণ ও অনুমোদিত প্রোটোকলের সাথে সামঞ্জস্য যাচাই।
                </p>
              </div>

              <button
                onClick={triggerAiAnalysis}
                disabled={isAiLoading}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAiLoading ? 'বিশ্লেষণ চলছে...' : 'পুনরায় বিশ্লেষণ'}</span>
              </button>
            </div>

            {isAiLoading ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-sm font-semibold text-slate-700">
                  হিজামা ক্লিনিক্যাল অ্যাসিস্ট্যান্ট রোগীর তথ্য বিশ্লেষণ করছে...
                </p>
                <p className="text-xs text-slate-400">
                  অনুমোদিত প্রোটোকল ডেটাবেসের সাথে লক্ষণের মিল পরীক্ষা করা হচ্ছে
                </p>
              </div>
            ) : aiResult ? (
              <div className="space-y-5">
                {/* Summary Card */}
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    ক্লিনিক্যাল সারসংক্ষেপ:
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium">
                    {aiResult.patientSummaryBn}
                  </p>
                </div>

                {/* Matched Protocols from Verified Database */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    মিল পাওয়া থেরাপিস্ট-অনুমোদিত প্রোটোকল:
                  </div>
                  {aiResult.matchingProtocols.map((mp, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setSelectedProtocolId(mp.protocolId);
                        if (mp.approvedPointIds) {
                          setSelectedPointIds(mp.approvedPointIds);
                          setCupsUsedCount(mp.approvedPointIds.length);
                        }
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedProtocolId === mp.protocolId
                          ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-sm text-slate-900">
                          {mp.protocolNameBn}
                        </div>
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          কনফিডেন্স: {mp.confidenceLevel === 'high' ? 'উচ্চ' : 'মাঝারি'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {mp.matchReasonBn}
                      </p>
                      <div className="text-xs text-emerald-700 font-semibold mt-2">
                        অনুমোদিত পয়েন্ট সংখ্যা: {mp.approvedPointIds.length}টি
                      </div>
                    </div>
                  ))}
                </div>

                {/* Missing Info / Red Flags */}
                {aiResult.missingInformationBn && aiResult.missingInformationBn.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
                    <div className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-amber-700" />
                      <span>প্রয়োজনীয় অতিরিক্ত পর্যবেক্ষণ ও তথ্য:</span>
                    </div>
                    <ul className="text-xs space-y-1 list-disc list-inside text-amber-900">
                      {aiResult.missingInformationBn.map((mi, i) => (
                        <li key={i}>{mi}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Clinical Disclaimer */}
                <div className="text-[11px] text-slate-500 bg-slate-100 p-3 rounded-lg border border-slate-200">
                  <strong>সতর্কবার্তা:</strong> {aiResult.disclaimerBn} {aiResult.therapistDecisionRequiredNoteBn}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <p className="text-sm">বিশ্লেষণ প্রস্তুত নয়। 'পুনরায় বিশ্লেষণ' চাপুন।</p>
              </div>
            )}
          </div>
        )}

        {/* ================= STEP 7: Interactive Anatomical Body Map & Point Selection ================= */}
        {currentStep === 7 && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  হিজামা পয়েন্ট নির্বাচন ও এনাটমিক্যাল বডি ম্যাপ
                </h3>
                <p className="text-xs text-slate-500">
                  বডি ম্যাপে ক্লিক করে পয়েন্ট নির্বাচন বা পরিমার্জন করুন।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  মোট নির্বাচিত পয়েন্ট:
                </span>
                <span className="text-sm font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  {selectedPointIds.length}টি কাপ
                </span>
              </div>
            </div>

            {/* Body Map Visualizer */}
            <BodyMap
              points={points}
              selectedPointIds={selectedPointIds}
              onTogglePoint={handleTogglePoint}
            />

            {/* Cupping Technique & Cup count settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  কাপিং টেকনিক
                </label>
                <select
                  value={cuppingTechnique}
                  onChange={(e) => setCuppingTechnique(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-slate-300 text-xs font-medium"
                >
                  <option value="ওয়েট হিজামা (মাইক্রো-ইনসিশন)">
                    ওয়েট হিজামা (মাইক্রো-ইনসিশন ও রক্তমোক্ষণ)
                  </option>
                  <option value="ড্রাই কাপিং (ভ্যাকিউম সাকশন)">
                    ড্রাই কাপিং (শুধুমাত্র ভ্যাকিউম সাকশন)
                  </option>
                  <option value="স্লাইডিং / ম্যাসাজ কাপিং">
                    স্লাইডিং / ম্যাসাজ কাপিং
                  </option>
                  <option value="ফ্ল্যাশ কাপিং">ফ্ল্যাশ কাপিং</option>
                  <option value="কম্বাইন্ড সুন্নাহ থেরাপি">
                    কম্বাইন্ড সুন্নাহ থেরাপি
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  ব্যবহৃত মোট কাপ সংখ্যা
                </label>
                <input
                  type="number"
                  value={cupsUsedCount}
                  onChange={(e) => setCupsUsedCount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white rounded-lg border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 8: Consent & Final Therapist Confirmation ================= */}
        {currentStep === 8 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                সম্মতিপত্র, আফটারকেয়ার ও থেরাপিস্ট নিশ্চিতকরণ
              </h3>
              <p className="text-xs text-slate-500">
                সেশন শেষ করার পূর্বে থেরাপিউটিক নোট ও রোগীর সম্মতি রেকর্ড করুন।
              </p>
            </div>

            {/* Summary Preview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-slate-800 text-sm border-b border-slate-200 pb-1.5">
                <span>রোগী: {name} ({age} বছর, {gender === 'male' ? 'পুরুষ' : 'মহিলা'})</span>
                <span className="text-emerald-700">মোবাইল: {phone}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                <div>
                  <strong>প্রধান অভিযোগ:</strong> {mainComplaint}
                </div>
                <div>
                  <strong>প্রোটোকল:</strong> {protocols.find(p => p.id === selectedProtocolId)?.nameBn || 'কাস্টম'}
                </div>
                <div>
                  <strong>নির্বাচিত পয়েন্ট:</strong> {selectedPointIds.length}টি কাপ
                </div>
                <div>
                  <strong>থেরাপিস্ট:</strong> মুহা. আব্দুল্লাহ
                </div>
              </div>
            </div>

            {/* Treatment & Aftercare Notes */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  সেশনের ক্লিনিক্যাল নোট ও রোগীর রেসপন্স
                </label>
                <textarea
                  rows={2}
                  value={treatmentNotes}
                  onChange={(e) => setTreatmentNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  রোগীর জন্য আফটারকেয়ার নির্দেশিকা (প্রেসক্রিপশনে প্রিন্ট হবে)
                </label>
                <textarea
                  rows={3}
                  value={aftercareInstructions}
                  onChange={(e) => setAftercareInstructions(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    পরবর্তী ফলো-আপ তারিখ
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    রোগীর তাৎক্ষণিক অনুভূতি
                  </label>
                  <select
                    value={patientResponse}
                    onChange={(e) => setPatientResponse(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  >
                    <option value="instant_relief">তাৎক্ষণিক স্বস্তি ও হালকা অনুভব</option>
                    <option value="well_tolerated">সহজভাবে সহ্য করেছেন (স্বাভাবিক)</option>
                    <option value="mild_dizziness">হালকা মাথা ঘোরা (পানি/মধু পরিবেশন করা হয়েছে)</option>
                    <option value="uncomfortable">অস্বস্তি প্রকাশ করেছেন</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Mandatory Therapist Review & Consent Checklist */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5 text-xs text-emerald-950">
              <div className="font-bold text-emerald-900 uppercase tracking-wider text-xs">
                থেরাপিস্ট নিশ্চিতকরণ ও সম্মতি চেকলিস্ট *
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={therapistCheck1}
                  onChange={(e) => setTherapistCheck1(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>আমি রোগীর মৌখিক ও শারীরিক তথ্য যথাযথভাবে যাচাই করেছি</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={therapistCheck2}
                  onChange={(e) => setTherapistCheck2(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>Safety screening সম্পন্ন করেছি ও কন্ট্রাইন্ডিকেশন ঝুঁকিমুক্ত</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={therapistCheck3}
                  onChange={(e) => setTherapistCheck3(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>অনুমোদিত হিজামা প্রোটোকল ও পয়েন্টসমূহ পর্যালোচনা করা হয়েছে</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={therapistCheck4}
                  onChange={(e) => setTherapistCheck4(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>রোগীর সম্মতি গ্রহণপূর্বক চিকিৎসা পরিকল্পনা অনুমোদন করছি</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Wizard Action Footer Bar */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <div>
          {currentStep > 1 && (
            <button
              onClick={handlePrevStep}
              className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>পূর্ববর্তী ধাপ</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentStep < 8 ? (
            <button
              onClick={handleNextStep}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-emerald-700/20 cursor-pointer transition-all active:scale-95"
            >
              <span>পরবর্তী ধাপ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSaveComplete}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-700/30 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'সংরক্ষণ হচ্ছে...' : 'সেশন সম্পন্ন ও রিপোর্ট প্রিন্ট করুন'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
