import React, { useState, useEffect, useRef } from 'react';
import {
  Search, QrCode, Barcode, UserCheck, Shield, ShieldAlert, ShieldCheck,
  Plus, Trash2, Edit3, CheckCircle2, AlertTriangle, Activity, Users,
  Settings, LogOut, Download, RefreshCw, Palette, Building2, Upload,
  Lock, FileText, ChevronRight, X, Check, Eye, EyeOff, Database, Wifi, WifiOff
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { auth, db, isFirebaseConfigured } from './firebase';

// --- INITIAL DEFAULT DATA (สำหรับโหมด Demo หรือการ Seed ข้อมูลครั้งแรก) ---
const DEFAULT_BRANDING = {
  institutionName: 'โรงพยาบาลตัวอย่าง (DSC Center)',
  departmentName: 'กลุ่มงานออร์โธปิดิกส์ • คลินิกข้อเข่าเทียม (TKA)',
  tagline: 'ระบบติดตามตัวชี้วัดคุณภาพการดูแลผู้ป่วยเฉพาะโรค (Disease Specific Care)',
  primaryColor: '#0f4c81',
  logoUrl: ''
};

const DEFAULT_PARAMETERS = [
  { id: 'phase', label: 'ระยะการประเมิน (Phase)', type: 'select', options: ['Pre-op', 'Intra-op', 'Post-op Day 1', 'Post-op Day 2', 'Discharge', 'F/U 2 Wks', 'F/U 6 Wks', 'F/U 3 Mos'], unit: '', required: true, order: 1, isActive: true },
  { id: 'vas_pain', label: 'ระดับความปวด (VAS Pain Score)', type: 'number', unit: 'คะแนน (0-10)', alertRule: 'gt:4', alertMsg: 'Pain Score > 4 ควรประเมินการระงับปวดซ้ำ', required: true, order: 2, isActive: true },
  { id: 'knee_flexion', label: 'มุมงอเข่า (Knee Flexion ROM)', type: 'number', unit: 'องศา (°)', alertRule: 'lt:90', alertMsg: 'Knee Flexion < 90° เสี่ยงภาวะข้อเข่ายึดติด (Stiffness)', required: true, order: 3, isActive: true },
  { id: 'extension_lag', label: 'Extension Lag', type: 'number', unit: 'องศา (°)', alertRule: 'gt:5', alertMsg: 'Extension Lag > 5° ควรเน้นกายภาพเหยียดเข่า', required: false, order: 4, isActive: true },
  { id: 'ambulation', label: 'ความสามารถในการเดิน (Ambulation)', type: 'select', options: ['Bed rest', 'Dangling / Sitting', 'Stand with Walker', 'Walk with Walker < 10m', 'Walk with Walker >= 10m', 'Independent / Cane'], unit: '', required: true, order: 5, isActive: true },
  { id: 'atb_prophylaxis', label: 'การให้ยาปฏิชีวนะป้องกันการติดเชื้อ (ATB)', type: 'select', options: ['ได้รับภายใน 60 นาทีก่อนลงมีด', 'ได้รับเกิน 60 นาที', 'หยุดยาภายใน 24 ชม. หลังผ่าตัด', 'ให้ยาต่อ > 24 ชม. (ระบุเหตุผล)'], unit: '', required: false, order: 6, isActive: true },
  { id: 'vte_prophylaxis', label: 'การป้องกันลิ่มเลือดอุดตัน (VTE Prophylaxis)', type: 'select', options: ['Mechanical (IPC/Stocking)', 'Pharmacological (Aspirin/LMWH)', 'Combined (Mechanical + Med)', 'ไม่ได้รับ (มีข้อห้าม)'], unit: '', required: false, order: 7, isActive: true },
  { id: 'wound_status', label: 'ลักษณะแผลผ่าตัด (Wound Condition)', type: 'select', options: ['แผลแห้งดี ไม่มีซึม', 'มีเลือด/น้ำเหลืองซึมเล็กน้อย', 'บวมแดงร้อน (สงสัยติดเชื้อ)', 'Discharge / Dehiscence'], unit: '', alertRule: 'neq:แผลแห้งดี ไม่มีซึม', alertMsg: 'พบความผิดปกติของแผลผ่าตัด กรุณารายงานแพทย์', required: true, order: 8, isActive: true },
  { id: 'note', label: 'บันทึกเพิ่มเติม / แผนการดูแล', type: 'text', unit: '', required: false, order: 9, isActive: true }
];

const DEMO_PATIENTS = {
  '6700123': {
    hn: '6700123',
    fullName: 'นางสมศรี ใจดี',
    age: 68,
    gender: 'หญิง',
    side: 'Right TKA',
    surgeryDate: '2026-11-28',
    assessments: [
      {
        id: 'rec-1',
        createdAt: '2026-11-29 09:30',
        recordedBy: 'พว.วิภาดา (User)',
        verifiedBy: 'พว.สุภาพร (Supervisor)',
        values: {
          phase: 'Post-op Day 1',
          vas_pain: 3,
          knee_flexion: 85,
          extension_lag: 0,
          ambulation: 'Stand with Walker',
          atb_prophylaxis: 'หยุดยาภายใน 24 ชม. หลังผ่าตัด',
          vte_prophylaxis: 'Combined (Mechanical + Med)',
          wound_status: 'แผลแห้งดี ไม่มีซึม',
          note: 'ผู้ป่วยให้ความร่วมมือดี เริ่มฝึกกระดกข้อเท้าและเกร็งกล้ามเนื้อต้นขา'
        },
        auditLogs: []
      },
      {
        id: 'rec-2',
        createdAt: '2026-11-30 14:15',
        recordedBy: 'กภ.ธนากร (User)',
        verifiedBy: null,
        values: {
          phase: 'Post-op Day 2',
          vas_pain: 2,
          knee_flexion: 95,
          extension_lag: 0,
          ambulation: 'Walk with Walker >= 10m',
          atb_prophylaxis: 'หยุดยาภายใน 24 ชม. หลังผ่าตัด',
          vte_prophylaxis: 'Combined (Mechanical + Med)',
          wound_status: 'แผลแห้งดี ไม่มีซึม',
          note: 'เดินได้มั่นคงขึ้น เตรียมวางแผนจำหน่ายพรุ่งนี้'
        },
        auditLogs: []
      }
    ]
  },
  '6700456': {
    hn: '6700456',
    fullName: 'นายสมชาย มั่นคง',
    age: 72,
    gender: 'ชาย',
    side: 'Left TKA',
    surgeryDate: '2026-11-29',
    assessments: [
      {
        id: 'rec-3',
        createdAt: '2026-11-30 10:00',
        recordedBy: 'พว.วิภาดา (User)',
        verifiedBy: null,
        values: {
          phase: 'Post-op Day 1',
          vas_pain: 6,
          knee_flexion: 75,
          extension_lag: 5,
          ambulation: 'Dangling / Sitting',
          atb_prophylaxis: 'ได้รับภายใน 60 นาทีก่อนลงมีด',
          vte_prophylaxis: 'Mechanical (IPC/Stocking)',
          wound_status: 'แผลแห้งดี ไม่มีซึม',
          note: 'ปวดแผลค่อนข้างมาก รายงานแพทย์ปรับยาแก้ปวดแล้ว'
        },
        auditLogs: []
      }
    ]
  }
};

const DEMO_USERS = [
  { uid: 'demo-user', email: 'nurse01@hospital.go.th', name: 'พว.วิภาดา รักษาดี', role: 'user', department: 'หอผู้ป่วยออร์โธปิดิกส์หญิง', active: true },
  { uid: 'demo-sup', email: 'sup01@hospital.go.th', name: 'พว.สุภาพร ตรวจคุณภาพ', role: 'supervisor', department: 'หัวหน้าหอผู้ป่วย / DSC Coordinator', active: true },
  { uid: 'demo-admin', email: 'admin01@hospital.go.th', name: 'นพ.ธีรพงษ์ ใจเที่ยง', role: 'admin', department: 'ประธานทีม DSC TKA', active: true }
];

const THEME_PRESETS = [
  { name: 'น้ำเงินกรมท่า (Medical Navy)', color: '#0f4c81' },
  { name: 'เขียวการแพทย์ (Clinical Teal)', color: '#0d7377' },
  { name: 'เขียวมรกต (Hospital Green)', color: '#15803d' },
  { name: 'แดงเลือดหมู (Academic Maroon)', color: '#881337' },
  { name: 'ม่วงคราม (Royal Indigo)', color: '#4338ca' },
  { name: 'เทาเข้ม (Modern Slate)', color: '#334155' }
];

export default function App() {
  // Auth & User State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Global App Data State
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [parameters, setParameters] = useState(DEFAULT_PARAMETERS);
  const [patients, setPatients] = useState(DEMO_PATIENTS);
  const [usersList, setUsersList] = useState(DEMO_USERS);
  const [isDbEmpty, setIsDbEmpty] = useState(false);

  // Navigation & Workflow State
  const [activeTab, setActiveTab] = useState('lookup'); // lookup | patient | kpi | params | users | branding
  const [hnInput, setHnInput] = useState('');
  const [pendingPatient, setPendingPatient] = useState(null);
  const [selectedPatientHn, setSelectedPatientHn] = useState(null);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Assessment Form State
  const [formValues, setFormValues] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [editReason, setEditReason] = useState('');

  // New Patient Form State
  const [newPatientData, setNewPatientData] = useState({
    hn: '', fullName: '', age: '', gender: 'หญิง', side: 'Right TKA', surgeryDate: new Date().toISOString().split('T')[0]
  });

  // New Parameter Form State
  const [newParam, setNewParam] = useState({
    label: '', type: 'number', unit: '', optionsText: '', alertRule: '', alertMsg: '', required: false
  });

  // New User Form State (Admin)
  const [newUserForm, setNewUserForm] = useState({
    uid: '', email: '', name: '', role: 'user', department: ''
  });

  // Branding Draft State
  const [brandingDraft, setBrandingDraft] = useState(DEFAULT_BRANDING);

  const hnInputRef = useRef(null);

  const showToast = (msg, type = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  // 1. Firebase Auth Listener
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (userData.active === false) {
              await signOut(auth);
              setLoginError('บัญชีผู้ใช้งานนี้ถูกระงับสิทธิ์ กรุณาติดต่อ Admin');
              setCurrentUser(null);
            } else {
              setCurrentUser({ uid: firebaseUser.uid, email: firebaseUser.email, ...userData });
            }
          } else {
            // Fallback กรณีเพิ่งสร้างใน Auth แต่ยังไม่ได้สร้าง Document ใน users
            setCurrentUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.email.split('@')[0],
              role: 'admin',
              department: 'ผู้ดูแลระบบเริ่มต้น'
            });
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
          setLoginError('ไม่สามารถดึงข้อมูลสิทธิ์ผู้ใช้งานได้ กรุณาตรวจสอบ Firestore Rules');
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Listeners
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    // Listen to Branding (อ่านได้แม้ยังไม่ Login เพื่อแสดงหน้าแรก)
    const unsubBranding = onSnapshot(doc(db, 'settings', 'branding'), (docSnap) => {
      if (docSnap.exists()) {
        setBranding(docSnap.data());
        setBrandingDraft(docSnap.data());
      } else {
        setIsDbEmpty(true);
      }
    });

    if (!currentUser) {
      return () => unsubBranding();
    }

    // Listen to Parameters
    const qParams = query(collection(db, 'dsc_parameters'), orderBy('order', 'asc'));
    const unsubParams = onSnapshot(qParams, (snapshot) => {
      if (!snapshot.empty) {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setParameters(list);
        setIsDbEmpty(false);
      } else {
        setIsDbEmpty(true);
      }
    });

    // Listen to Patients
    const unsubPatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      const pMap = {};
      snapshot.docs.forEach(d => {
        pMap[d.id] = { hn: d.id, ...d.data(), assessments: patients[d.id]?.assessments || [] };
      });
      setPatients(prev => {
        const merged = { ...pMap };
        Object.keys(merged).forEach(hn => {
          if (prev[hn]?.assessments) merged[hn].assessments = prev[hn].assessments;
        });
        return merged;
      });
    });

    // Listen to Users List
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const uList = snapshot.docs.map(d => ({ uid: d.id, ...d.data() }));
      setUsersList(uList);
    });

    return () => {
      unsubBranding();
      unsubParams();
      unsubPatients();
      unsubUsers();
    };
  }, [currentUser]);

  // 3. Listen to Selected Patient's Assessments Real-time
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser || !selectedPatientHn) return;

    const qAssess = query(
      collection(db, 'patients', selectedPatientHn, 'assessments'),
      orderBy('createdAt', 'desc')
    );
    const unsubAssess = onSnapshot(qAssess, (snapshot) => {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setPatients(prev => ({
        ...prev,
        [selectedPatientHn]: {
          ...prev[selectedPatientHn],
          assessments: list
        }
      }));
    });

    return () => unsubAssess();
  }, [selectedPatientHn, currentUser]);

  // 4. QR Scanner Effect (html5-qrcode)
  useEffect(() => {
    if (!showQrScanner) return;
    const scanner = new Html5QrcodeScanner(
      'qr-reader-container',
      { fps: 10, qrbox: { width: 250, height: 150 } },
      false
    );

    scanner.render(
      (decodedText) => {
        const cleanHn = decodedText.trim();
        setHnInput(cleanHn);
        setShowQrScanner(false);
        scanner.clear().catch(() => {});
        handleLookupHn(cleanHn);
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [showQrScanner]);

  // Seed Initial Data to Firestore (สำหรับ Admin กดปุ่มตั้งค่าเริ่มต้นครั้งแรก)
  const handleSeedDatabase = async () => {
    if (!isFirebaseConfigured) return;
    try {
      await setDoc(doc(db, 'settings', 'branding'), DEFAULT_BRANDING);
      for (const p of DEFAULT_PARAMETERS) {
        const { id, ...rest } = p;
        await setDoc(doc(db, 'dsc_parameters', id), rest);
      }
      if (currentUser) {
        await setDoc(doc(db, 'users', currentUser.uid), {
          email: currentUser.email,
          name: currentUser.name,
          role: 'admin',
          department: currentUser.department || 'ผู้ดูแลระบบ DSC',
          active: true
        }, { merge: true });
      }
      setIsDbEmpty(false);
      showToast('สร้างโครงสร้างข้อมูลตั้งต้นบน Firebase เรียบร้อยแล้ว');
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการสร้างข้อมูลตั้งต้น: ' + err.message, 'error');
    }
  };

  // Login Handlers
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!isFirebaseConfigured) {
      const found = DEMO_USERS.find(u => u.email === loginEmail);
      if (found) {
        setCurrentUser(found);
        showToast(`เข้าสู่ระบบโหมดทดลองในสิทธิ์ ${found.role.toUpperCase()}`);
      } else {
        setLoginError('โหมดทดลอง: กรุณากดปุ่มเข้าสู่ระบบด่วนด้านล่าง หรือใส่ค่า Firebase ในไฟล์ .env.local');
      }
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      showToast('เข้าสู่ระบบสำเร็จ');
    } catch (err) {
      setLoginError('อีเมลหรือรหัสผ่านไม่ถูกต้อง (' + err.code + ')');
    }
  };

  const handleDemoQuickLogin = (demoUser) => {
    setCurrentUser(demoUser);
    setActiveTab('lookup');
    showToast(`เข้าสู่ระบบจำลอง: ${demoUser.name} (${demoUser.role.toUpperCase()})`);
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      await signOut(auth);
    }
    setCurrentUser(null);
    setSelectedPatientHn(null);
    setPendingPatient(null);
    setActiveTab('lookup');
  };

  // Patient Lookup & Two-Identifier Verification
  const handleLookupHn = (overrideHn) => {
    const targetHn = (overrideHn ?? hnInput).trim();
    if (!targetHn) return;

    const found = patients[targetHn];
    if (found) {
      setPendingPatient(found);
    } else {
      setNewPatientData({
        hn: targetHn,
        fullName: '',
        age: '',
        gender: 'หญิง',
        side: 'Right TKA',
        surgeryDate: new Date().toISOString().split('T')[0]
      });
      setShowNewPatientModal(true);
    }
  };

  const confirmPatientIdentity = () => {
    setSelectedPatientHn(pendingPatient.hn);
    setPendingPatient(null);
    setHnInput('');
    setActiveTab('patient');
    resetAssessmentForm();
  };

  const handleCreateNewPatient = async (e) => {
    e.preventDefault();
    const hn = newPatientData.hn.trim();
    if (!hn || !newPatientData.fullName.trim()) return;

    const patientPayload = {
      hn,
      fullName: newPatientData.fullName.trim(),
      age: Number(newPatientData.age) || 0,
      gender: newPatientData.gender,
      side: newPatientData.side,
      surgeryDate: newPatientData.surgeryDate,
      createdBy: currentUser.name
    };

    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'patients', hn), patientPayload);
        showToast(`ลงทะเบียนผู้ป่วย HN ${hn} สำเร็จ`);
      } catch (err) {
        showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
        return;
      }
    } else {
      setPatients(prev => ({
        ...prev,
        [hn]: { ...patientPayload, assessments: [] }
      }));
      showToast(`ลงทะเบียนผู้ป่วย HN ${hn} สำเร็จ (Demo)`);
    }

    setShowNewPatientModal(false);
    setSelectedPatientHn(hn);
    setActiveTab('patient');
    resetAssessmentForm();
  };

  // Assessment Form & Alert Checking
  const resetAssessmentForm = () => {
    const initial = {};
    parameters.filter(p => p.isActive).forEach(p => {
      initial[p.id] = p.type === 'select' && p.options?.length ? p.options[0] : '';
    });
    setFormValues(initial);
    setEditingRecord(null);
    setEditReason('');
  };

  const checkClinicalAlerts = (values) => {
    const alerts = [];
    parameters.filter(p => p.isActive && p.alertRule).forEach(p => {
      const val = values[p.id];
      if (val === '' || val === undefined || val === null) return;
      const [op, threshold] = p.alertRule.split(':');
      if (op === 'gt' && Number(val) > Number(threshold)) alerts.push(p.alertMsg);
      if (op === 'lt' && Number(val) < Number(threshold)) alerts.push(p.alertMsg);
      if (op === 'neq' && String(val) !== threshold) alerts.push(p.alertMsg);
    });
    return alerts;
  };

  const handleSaveAssessment = async (e) => {
    e.preventDefault();
    if (!selectedPatientHn) return;

    const nowStr = new Date().toLocaleString('th-TH', {
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });

    if (editingRecord) {
      if (currentUser.role === 'user') {
        showToast('สิทธิ์ User ไม่สามารถแก้ไขข้อมูลย้อนหลังได้', 'error');
        return;
      }
      if (!editReason.trim()) {
        showToast('กรุณาระบุเหตุผลในการแก้ไขข้อมูล (Audit Log)', 'error');
        return;
      }

      const newLog = {
        editedAt: nowStr,
        editedBy: `${currentUser.name} (${currentUser.role})`,
        reason: editReason.trim()
      };
      const updatedLogs = [...(editingRecord.auditLogs || []), newLog];

      if (isFirebaseConfigured) {
        try {
          await updateDoc(doc(db, 'patients', selectedPatientHn, 'assessments', editingRecord.id), {
            values: formValues,
            auditLogs: updatedLogs
          });
          showToast('อัปเดตข้อมูลและบันทึก Audit Log เรียบร้อย');
        } catch (err) {
          showToast('แก้ไขข้อมูลไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        setPatients(prev => {
          const p = prev[selectedPatientHn];
          const updatedAssess = p.assessments.map(a =>
            a.id === editingRecord.id ? { ...a, values: formValues, auditLogs: updatedLogs } : a
          );
          return { ...prev, [selectedPatientHn]: { ...p, assessments: updatedAssess } };
        });
        showToast('อัปเดตข้อมูลเรียบร้อย (Demo)');
      }
    } else {
      const recordPayload = {
        createdAt: nowStr,
        timestamp: isFirebaseConfigured ? serverTimestamp() : Date.now(),
        recordedBy: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
        verifiedBy: null,
        values: formValues,
        auditLogs: []
      };

      if (isFirebaseConfigured) {
        try {
          await addDoc(collection(db, 'patients', selectedPatientHn, 'assessments'), recordPayload);
          showToast('บันทึกข้อมูลการประเมินแบบ Real-time เรียบร้อย');
        } catch (err) {
          showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        const newRec = { ...recordPayload, id: 'rec-' + Date.now() };
        setPatients(prev => {
          const p = prev[selectedPatientHn];
          return { ...prev, [selectedPatientHn]: { ...p, assessments: [newRec, ...(p.assessments || [])] } };
        });
        showToast('บันทึกข้อมูลเรียบร้อย (Demo)');
      }
    }

    resetAssessmentForm();
  };

  const handleVerifyRecord = async (record) => {
    if (currentUser.role === 'user') return;
    const verifierLabel = `${currentUser.name} (${currentUser.role.toUpperCase()})`;

    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'patients', selectedPatientHn, 'assessments', record.id), {
          verifiedBy: verifierLabel
        });
        showToast('รับรองความถูกต้องของข้อมูล (Verified) แล้ว');
      } catch (err) {
        showToast('ไม่สามารถ Verify ได้: ' + err.message, 'error');
      }
    } else {
      setPatients(prev => {
        const p = prev[selectedPatientHn];
        const updated = p.assessments.map(a => a.id === record.id ? { ...a, verifiedBy: verifierLabel } : a);
        return { ...prev, [selectedPatientHn]: { ...p, assessments: updated } };
      });
      showToast('รับรองข้อมูลแล้ว (Demo)');
    }
  };

  // Admin: Parameter Management
  const handleAddParameter = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'admin' || !newParam.label.trim()) return;

    const id = 'param_' + Date.now();
    const paramObj = {
      label: newParam.label.trim(),
      type: newParam.type,
      unit: newParam.unit.trim(),
      options: newParam.type === 'select' ? newParam.optionsText.split(',').map(s => s.trim()).filter(Boolean) : [],
      alertRule: newParam.alertRule.trim(),
      alertMsg: newParam.alertMsg.trim(),
      required: newParam.required,
      order: parameters.length + 1,
      isActive: true
    };

    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'dsc_parameters', id), paramObj);
        showToast(`เพิ่มตัวชี้วัด "${paramObj.label}" ลงฐานข้อมูลแล้ว`);
      } catch (err) {
        showToast('เพิ่มตัวชี้วัดไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setParameters(prev => [...prev, { id, ...paramObj }]);
      showToast(`เพิ่มตัวชี้วัด "${paramObj.label}" เรียบร้อย`);
    }

    setNewParam({ label: '', type: 'number', unit: '', optionsText: '', alertRule: '', alertMsg: '', required: false });
  };

  const toggleParameterActive = async (param) => {
    if (currentUser.role !== 'admin') return;
    if (isFirebaseConfigured) {
      await updateDoc(doc(db, 'dsc_parameters', param.id), { isActive: !param.isActive });
    } else {
      setParameters(prev => prev.map(p => p.id === param.id ? { ...p, isActive: !p.isActive } : p));
    }
    showToast(`อัปเดตสถานะตัวชี้วัด "${param.label}" แล้ว`);
  };

  // Admin: User Management
  const handleSaveUserRole = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'admin' || !newUserForm.uid.trim() || !newUserForm.name.trim()) return;

    const userPayload = {
      email: newUserForm.email.trim(),
      name: newUserForm.name.trim(),
      role: newUserForm.role,
      department: newUserForm.department.trim(),
      active: true
    };

    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'users', newUserForm.uid.trim()), userPayload, { merge: true });
        showToast('บันทึกสิทธิ์ผู้ใช้งานลง Firestore เรียบร้อย');
      } catch (err) {
        showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setUsersList(prev => [...prev, { uid: newUserForm.uid.trim(), ...userPayload }]);
      showToast('เพิ่มผู้ใช้งานเรียบร้อย (Demo)');
    }
    setNewUserForm({ uid: '', email: '', name: '', role: 'user', department: '' });
  };

  const handleChangeExistingUserRole = async (targetUser, newRole) => {
    if (currentUser.role !== 'admin') return;
    if (isFirebaseConfigured) {
      await updateDoc(doc(db, 'users', targetUser.uid), { role: newRole });
    } else {
      setUsersList(prev => prev.map(u => u.uid === targetUser.uid ? { ...u, role: newRole } : u));
    }
    showToast(`เปลี่ยนสิทธิ์ของ ${targetUser.name} เป็น ${newRole.toUpperCase()} แล้ว`);
  };

  // Admin: Branding & Theme
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBrandingDraft(prev => ({ ...prev, logoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBranding = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'admin') return;
    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'settings', 'branding'), brandingDraft);
        showToast('บันทึกอัตลักษณ์องค์กรและธีมสีลง Firebase แล้ว');
      } catch (err) {
        showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setBranding(brandingDraft);
      showToast('บันทึกการตั้งค่าองค์กรเรียบร้อย (Demo)');
    }
  };

  // Export CSV
  const handleExportCsv = (patientObj) => {
    if (currentUser.role === 'user') {
      showToast('เฉพาะ Supervisor และ Admin เท่านั้นที่ Export ข้อมูลได้', 'error');
      return;
    }
    const activeParams = parameters.filter(p => p.isActive);
    const headers = ['Institution', 'HN', 'FullName', 'Side', 'SurgeryDate', 'RecordedAt', 'RecordedBy', 'VerifiedBy', ...activeParams.map(p => p.label)];
    const rows = (patientObj.assessments || []).map(rec => [
      `"${branding.institutionName}"`,
      `"${patientObj.hn}"`,
      `"${patientObj.fullName}"`,
      `"${patientObj.side}"`,
      `"${patientObj.surgeryDate}"`,
      `"${rec.createdAt}"`,
      `"${rec.recordedBy}"`,
      `"${rec.verifiedBy || 'Pending'}"`,
      ...activeParams.map(p => `"${rec.values?.[p.id] ?? ''}"`)
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DSC_TKA_${patientObj.hn}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`ส่งออกไฟล์รายงานของ HN ${patientObj.hn} เรียบร้อย`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700" />
          <p className="text-slate-600 font-medium">กำลังเชื่อมต่อระบบ DSC TKA CareTrack...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 1: LOGIN SCREEN
  // ==========================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          {/* Branded Header */}
          <div style={{ backgroundColor: branding.primaryColor }} className="p-6 text-white text-center">
            <div className="w-16 h-16 mx-auto bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3 border border-white/25 overflow-hidden">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt="Logo" className="w-full h-full object-contain p-1 bg-white" />
              ) : (
                <Activity className="w-9 h-9 text-white" />
              )}
            </div>
            <h1 className="text-xl font-bold tracking-tight">{branding.institutionName}</h1>
            <p className="text-xs text-white/85 mt-1">{branding.departmentName}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 text-xs">
              {isFirebaseConfigured ? (
                <><Wifi className="w-3.5 h-3.5 text-emerald-300" /> <span>Firebase Cloud Connected</span></>
              ) : (
                <><WifiOff className="w-3.5 h-3.5 text-amber-300" /> <span>Local Demo Mode (ยังไม่ใส่ .env)</span></>
              )}
            </div>
          </div>

          {/* Login Form */}
          <div className="p-6 sm:p-8">
            <div className="mb-5 text-center">
              <h2 className="text-lg font-bold text-slate-800">เข้าสู่ระบบติดตามคุณภาพ DSC TKA</h2>
              <p className="text-xs text-slate-500 mt-0.5">{branding.tagline}</p>
            </div>

            {loginError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">อีเมลบุคลากร (Email)</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@hospital.go.th"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่าน (Password)</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                style={{ backgroundColor: branding.primaryColor }}
                className="w-full py-2.5 px-4 rounded-xl text-white font-semibold text-sm shadow-md hover:opacity-95 transition"
              >
                เข้าสู่ระบบ
              </button>
            </form>

            {/* Quick Demo Buttons (แสดงเฉพาะเมื่อยังไม่ต่อ Firebase) */}
            {!isFirebaseConfigured && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-500 text-center mb-3">
                  เข้าสู่ระบบด่วนสำหรับทดสอบสิทธิ์ (Demo Mode)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_USERS.map(u => (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => handleDemoQuickLogin(u)}
                      className="p-2 rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50 text-center transition"
                    >
                      <div className="text-xs font-bold uppercase text-slate-800">{u.role}</div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">{u.name.split(' ')[0]}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: MAIN APPLICATION WORKSPACE
  // ==========================================
  const selectedPatient = selectedPatientHn ? patients[selectedPatientHn] : null;
  const activeAlerts = checkClinicalAlerts(formValues);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Toast Notification */}
      {toastMsg && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium flex items-center gap-2 ${
          toastMsg.type === 'error' ? 'bg-red-600' : 'bg-slate-900'
        }`}>
          {toastMsg.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>{toastMsg.msg}</span>
        </div>
      )}

      {/* Top Navigation Header */}
      <header style={{ backgroundColor: branding.primaryColor }} className="text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0 overflow-hidden border border-white/20">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt="Logo" className="w-full h-full object-contain bg-white p-0.5" />
              ) : (
                <Activity className="w-6 h-6 text-white" />
              )}
            </div>
            <div className="truncate">
              <div className="font-bold text-sm sm:text-base leading-tight truncate">{branding.institutionName}</div>
              <div className="text-[11px] text-white/80 truncate">{branding.departmentName}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-xl text-xs">
              {currentUser.role === 'admin' && <ShieldAlert className="w-4 h-4 text-amber-300" />}
              {currentUser.role === 'supervisor' && <ShieldCheck className="w-4 h-4 text-emerald-300" />}
              {currentUser.role === 'user' && <Shield className="w-4 h-4 text-sky-300" />}
              <div>
                <div className="font-semibold leading-none">{currentUser.name}</div>
                <div className="text-[10px] text-white/75 uppercase mt-0.5">Role: {currentUser.role}</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1.5 transition"
              title="ออกจากระบบ"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">ออก</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-black/15 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto no-scrollbar gap-1 py-1.5 text-xs font-medium">
            <button
              onClick={() => setActiveTab('lookup')}
              className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                activeTab === 'lookup' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <Search className="w-3.5 h-3.5" /> ค้นหา HN / สแกน
            </button>

            {selectedPatient && (
              <button
                onClick={() => setActiveTab('patient')}
                className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                  activeTab === 'patient' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> แฟ้มคนไข้: {selectedPatient.hn}
              </button>
            )}

            {(currentUser.role === 'supervisor' || currentUser.role === 'admin') && (
              <button
                onClick={() => setActiveTab('kpi')}
                className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                  activeTab === 'kpi' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <Activity className="w-3.5 h-3.5" /> ภาพรวมคุณภาพ DSC
              </button>
            )}

            {currentUser.role === 'admin' && (
              <>
                <button
                  onClick={() => setActiveTab('params')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                    activeTab === 'params' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" /> จัดการ Parameter
                </button>

                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                    activeTab === 'users' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> จัดการสิทธิ์ผู้ใช้
                </button>

                <button
                  onClick={() => setActiveTab('branding')}
                  className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                    activeTab === 'branding' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" /> อัตลักษณ์องค์กร & สี
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* First-Time Firebase Database Seed Banner */}
      {isFirebaseConfigured && isDbEmpty && currentUser.role === 'admin' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-900 text-xs sm:text-sm">
              <Database className="w-5 h-5 text-amber-600 shrink-0" />
              <span>ตรวจพบว่าฐานข้อมูล Cloud Firestore ของคุณยังว่างอยู่ กดปุ่มเพื่อสร้างตัวชี้วัดมาตรฐาน TKA และตั้งค่าเริ่มต้น</span>
            </div>
            <button
              onClick={handleSeedDatabase}
              className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm shrink-0"
            >
              สร้างข้อมูลตั้งต้น (1-Click Setup)
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">

        {/* TAB 1: PATIENT LOOKUP & TWO-IDENTIFIER VERIFICATION */}
        {activeTab === 'lookup' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">ค้นหาผู้ป่วยด้วย HN (Quick Lookup)</h2>
                <p className="text-xs text-slate-500 mt-1">
                  พิมพ์รหัส HN, ยิงเครื่องอ่าน Barcode หรือกดสแกน QR Code จากป้ายข้อมือผู้ป่วย
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    ref={hnInputRef}
                    type="text"
                    autoFocus
                    value={hnInput}
                    onChange={(e) => setHnInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleLookupHn()}
                    placeholder="ระบุหรือยิงบาร์โค้ด HN เช่น 6700123..."
                    className="w-full pl-11 pr-4 py-2.5 border-2 border-slate-300 rounded-xl text-base font-semibold focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => handleLookupHn()}
                  style={{ backgroundColor: branding.primaryColor }}
                  className="px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95 transition"
                >
                  ค้นหา
                </button>
                <button
                  type="button"
                  onClick={() => setShowQrScanner(!showQrScanner)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-sm flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{showQrScanner ? 'ปิดกล้อง' : 'สแกน QR'}</span>
                </button>
              </div>

              {/* Camera QR Scanner Container */}
              {showQrScanner && (
                <div className="mt-5 p-4 bg-slate-900 rounded-xl text-white">
                  <div className="text-xs text-center mb-2 text-slate-300">ส่องกล้องไปที่ QR Code หรือ Barcode บนป้ายข้อมือคนไข้</div>
                  <div id="qr-reader-container" className="w-full max-w-sm mx-auto overflow-hidden rounded-lg bg-white text-slate-900" />
                </div>
              )}

              {/* Quick Sample HNs (สำหรับโหมด Demo) */}
              {!isFirebaseConfigured && (
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <Barcode className="w-4 h-4 text-slate-400" />
                  <span>จำลองยิงบาร์โค้ด:</span>
                  {Object.keys(patients).map(sampleHn => (
                    <button
                      key={sampleHn}
                      onClick={() => handleLookupHn(sampleHn)}
                      className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 font-mono font-semibold text-slate-700"
                    >
                      {sampleHn}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Recent / Registered Patients List */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">รายชื่อผู้ป่วยในโครงการ DSC TKA ({Object.keys(patients).length} ราย)</h3>
                <button
                  onClick={() => {
                    setNewPatientData({ hn: '', fullName: '', age: '', gender: 'หญิง', side: 'Right TKA', surgeryDate: new Date().toISOString().split('T')[0] });
                    setShowNewPatientModal(true);
                  }}
                  className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> ลงทะเบียนผู้ป่วยใหม่
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {Object.values(patients).map(p => (
                  <div
                    key={p.hn}
                    onClick={() => setPendingPatient(p)}
                    className="py-3 px-2 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">HN {p.hn}</span>
                        <span className="font-semibold text-sm text-slate-800">{p.fullName}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {p.side} • อายุ {p.age} ปี • วันผ่าตัด: {p.surgeryDate}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PATIENT CLINICAL RECORD & REAL-TIME FORM */}
        {activeTab === 'patient' && selectedPatient && (
          <div className="space-y-6">
            {/* Sticky Patient Identity Banner */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span style={{ backgroundColor: branding.primaryColor }} className="text-white font-mono text-xs font-bold px-2.5 py-1 rounded-lg">
                    HN: {selectedPatient.hn}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">{selectedPatient.fullName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                    {selectedPatient.side}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  เพศ: {selectedPatient.gender} • อายุ: {selectedPatient.age} ปี • วันที่ผ่าตัด: {selectedPatient.surgeryDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {(currentUser.role === 'supervisor' || currentUser.role === 'admin') && (
                  <button
                    onClick={() => handleExportCsv(selectedPatient)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                )}
                <button
                  onClick={() => { setSelectedPatientHn(null); setActiveTab('lookup'); }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  เปลี่ยนคนไข้
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Assessment Input Form */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800 text-sm">
                      {editingRecord ? 'แก้ไขข้อมูลย้อนหลัง (Audit Mode)' : 'บันทึกการประเมินอาการ TKA'}
                    </h3>
                    {editingRecord && (
                      <button onClick={resetAssessmentForm} className="text-xs text-slate-500 hover:text-slate-800">
                        ยกเลิกการแก้ไข
                      </button>
                    )}
                  </div>

                  {/* Real-time Clinical Alerts Preview */}
                  {activeAlerts.length > 0 && (
                    <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
                      <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" /> แจ้งเตือนเกณฑ์คุณภาพทางคลินิก:
                      </div>
                      {activeAlerts.map((msg, i) => (
                        <div key={i} className="text-xs text-amber-800 pl-5">• {msg}</div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSaveAssessment} className="space-y-3.5">
                    {parameters.filter(p => p.isActive).map(param => (
                      <div key={param.id}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {param.label} {param.unit && <span className="text-slate-400 font-normal">({param.unit})</span>}
                          {param.required && <span className="text-red-500 ml-0.5">*</span>}
                        </label>

                        {param.type === 'select' ? (
                          <select
                            required={param.required}
                            value={formValues[param.id] ?? ''}
                            onChange={(e) => setFormValues({ ...formValues, [param.id]: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-600"
                          >
                            {param.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : param.type === 'number' ? (
                          <input
                            type="number"
                            step="any"
                            required={param.required}
                            value={formValues[param.id] ?? ''}
                            onChange={(e) => setFormValues({ ...formValues, [param.id]: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                          />
                        ) : (
                          <input
                            type="text"
                            required={param.required}
                            value={formValues[param.id] ?? ''}
                            onChange={(e) => setFormValues({ ...formValues, [param.id]: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                          />
                        )}
                      </div>
                    ))}

                    {editingRecord && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                        <label className="block text-xs font-bold text-red-800 mb-1">
                          เหตุผลในการแก้ไขข้อมูลย้อนหลัง (บังคับระบุ) *
                        </label>
                        <input
                          type="text"
                          required
                          value={editReason}
                          onChange={(e) => setEditReason(e.target.value)}
                          placeholder="เช่น บันทึกองศาเข่าสลับข้าง / แก้ไขตัวเลขตามบันทึกกายภาพ"
                          className="w-full px-3 py-2 border border-red-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      style={{ backgroundColor: branding.primaryColor }}
                      className="w-full py-2.5 px-4 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95 transition mt-2"
                    >
                      {editingRecord ? 'บันทึกการแก้ไข & ลง Audit Log' : 'บันทึกข้อมูล Real-time'}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Real-time Assessment Timeline */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm">
                    ประวัติการติดตามผลแบบ Real-time ({(selectedPatient.assessments || []).length} รายการ)
                  </h3>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live Sync
                  </span>
                </div>

                {(selectedPatient.assessments || []).length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-400 text-sm">
                    ยังไม่มีข้อมูลการประเมินสำหรับผู้ป่วยรายนี้
                  </div>
                ) : (
                  (selectedPatient.assessments || []).map(rec => {
                    const recAlerts = checkClinicalAlerts(rec.values || {});
                    return (
                      <div key={rec.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <div>
                            <span className="font-bold text-sm text-slate-900">{rec.values?.phase || 'การประเมิน'}</span>
                            <div className="text-xs text-slate-500 mt-0.5">
                              เวลา: {rec.createdAt} • โดย: {rec.recordedBy}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {rec.verifiedBy ? (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                              </span>
                            ) : currentUser.role !== 'user' ? (
                              <button
                                onClick={() => handleVerifyRecord(rec)}
                                className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold"
                              >
                                กด Verify รับรอง
                              </button>
                            ) : (
                              <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs">รอตรวจสอบ</span>
                            )}

                            {currentUser.role === 'user' ? (
                              <span className="p-1.5 text-slate-300" title="สิทธิ์ User ถูกล็อกไม่ให้แก้ไขย้อนหลัง">
                                <Lock className="w-4 h-4" />
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingRecord(rec);
                                  setFormValues(rec.values || {});
                                  setEditReason('');
                                }}
                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                                title="แก้ไขข้อมูล (บังคับลง Audit Log)"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {recAlerts.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                            {recAlerts.map((a, idx) => <div key={idx}>⚠️ {a}</div>)}
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                          {parameters.filter(p => p.isActive && p.id !== 'phase').map(p => (
                            <div key={p.id} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                              <div className="text-slate-500 text-[11px]">{p.label}</div>
                              <div className="font-bold text-slate-800 mt-0.5">
                                {rec.values?.[p.id] ?? '-'} {rec.values?.[p.id] !== '' && rec.values?.[p.id] !== undefined ? p.unit : ''}
                              </div>
                            </div>
                          ))}
                        </div>

                        {rec.verifiedBy && (
                          <div className="text-[11px] text-emerald-700 pt-1">
                            ✓ รับรองความถูกต้องโดย: {rec.verifiedBy}
                          </div>
                        )}

                        {rec.auditLogs?.length > 0 && (
                          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] text-slate-600 space-y-1">
                            <div className="font-bold text-slate-700">ประวัติการแก้ไข (Audit Trail):</div>
                            {rec.auditLogs.map((log, i) => (
                              <div key={i}>• [{log.editedAt}] {log.editedBy}: "{log.reason}"</div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: KPI OVERVIEW (SUPERVISOR & ADMIN) */}
        {activeTab === 'kpi' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-1">สรุปตัวชี้วัดคุณภาพ DSC TKA</h2>
              <p className="text-xs text-slate-500 mb-5">ข้อมูลรวบรวมแบบ Real-time จากฐานข้อมูลผู้ป่วยในระบบ</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <div className="text-xs text-blue-700 font-semibold">จำนวนผู้ป่วย TKA ทั้งหมด</div>
                  <div className="text-2xl font-bold text-blue-950 mt-1">{Object.keys(patients).length} ราย</div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                  <div className="text-xs text-emerald-700 font-semibold">รายการประเมินที่ Verify แล้ว</div>
                  <div className="text-2xl font-bold text-emerald-950 mt-1">
                    {Object.values(patients).reduce((acc, p) => acc + (p.assessments || []).filter(a => a.verifiedBy).length, 0)} รายการ
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="text-xs text-amber-700 font-semibold">ตัวชี้วัดที่เปิดใช้งานอยู่</div>
                  <div className="text-2xl font-bold text-amber-950 mt-1">{parameters.filter(p => p.isActive).length} ตัวแปร</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DYNAMIC PARAMETER BUILDER (ADMIN ONLY) */}
        {activeTab === 'params' && currentUser.role === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 h-fit">
              <h3 className="font-bold text-slate-800 text-sm mb-4">เพิ่มตัวชี้วัดใหม่ (Add DSC Parameter)</h3>
              <form onSubmit={handleAddParameter} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อตัวชี้วัด *</label>
                  <input
                    type="text"
                    required
                    value={newParam.label}
                    onChange={(e) => setNewParam({ ...newParam, label: e.target.value })}
                    placeholder="เช่น ปริมาณเลือดที่เสีย (Estimated Blood Loss)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ประเภทข้อมูล</label>
                    <select
                      value={newParam.type}
                      onChange={(e) => setNewParam({ ...newParam, type: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                    >
                      <option value="number">ตัวเลข (Number)</option>
                      <option value="text">ข้อความ (Text)</option>
                      <option value="select">ตัวเลือก (Dropdown)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">หน่วยวัด (Unit)</label>
                    <input
                      type="text"
                      value={newParam.unit}
                      onChange={(e) => setNewParam({ ...newParam, unit: e.target.value })}
                      placeholder="เช่น mL, g/dL, คะแนน"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                </div>

                {newParam.type === 'select' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">รายการตัวเลือก (คั่นด้วยลูกน้ำ ,)</label>
                    <input
                      type="text"
                      required
                      value={newParam.optionsText}
                      onChange={(e) => setNewParam({ ...newParam, optionsText: e.target.value })}
                      placeholder="ปกติ, ผิดปกติเล็กน้อย, ต้องเฝ้าระวัง"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">เงื่อนไขแจ้งเตือน (Optional)</label>
                    <input
                      type="text"
                      value={newParam.alertRule}
                      onChange={(e) => setNewParam({ ...newParam, alertRule: e.target.value })}
                      placeholder="เช่น gt:500 หรือ lt:10"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความแจ้งเตือน</label>
                    <input
                      type="text"
                      value={newParam.alertMsg}
                      onChange={(e) => setNewParam({ ...newParam, alertMsg: e.target.value })}
                      placeholder="ระบุคำแนะนำหน้างาน"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: branding.primaryColor }}
                  className="w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95"
                >
                  + เพิ่มตัวชี้วัดเข้าสู่ฟอร์มทันที
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h3 className="font-bold text-slate-800 text-sm mb-4">รายการตัวชี้วัด TKA ทั้งหมด ({parameters.length})</h3>
              <div className="divide-y divide-slate-100">
                {parameters.map(p => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className={`font-semibold text-sm ${p.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                        {p.label} {p.unit && <span className="text-xs font-normal text-slate-500">({p.unit})</span>}
                      </div>
                      <div className="text-xs text-slate-500">
                        ประเภท: {p.type} {p.alertRule && `• แจ้งเตือนเมื่อ ${p.alertRule}`}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleParameterActive(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        p.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {p.isActive ? 'เปิดใช้งาน' : 'ซ่อนอยู่'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: USER & ROLE MANAGEMENT (ADMIN ONLY) */}
        {activeTab === 'users' && currentUser.role === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 h-fit">
              <h3 className="font-bold text-slate-800 text-sm mb-2">กำหนดสิทธิ์ผู้ใช้งาน (Firebase Auth UID)</h3>
              <p className="text-xs text-slate-500 mb-4">
                สร้างบัญชี Email/Password ใน Firebase Console แล้วนำรหัส UID มากำหนด Role ที่นี่
              </p>
              <form onSubmit={handleSaveUserRole} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Firebase UID *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.uid}
                    onChange={(e) => setNewUserForm({ ...newUserForm, uid: e.target.value })}
                    placeholder="คัดลอก UID จาก Firebase Authentication"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อ-นามสกุล / ตำแหน่ง *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    placeholder="เช่น พว.สมหญิง ใจดี"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">อีเมล</label>
                  <input
                    type="email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    placeholder="nurse@hospital.go.th"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ระดับสิทธิ์ (Role)</label>
                    <select
                      value={newUserForm.role}
                      onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                    >
                      <option value="user">User (หน้างาน)</option>
                      <option value="supervisor">Supervisor (หัวหน้า/ตรวจ)</option>
                      <option value="admin">Admin (ผู้ดูแลระบบ)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">หน่วยงาน/วอร์ด</label>
                    <input
                      type="text"
                      value={newUserForm.department}
                      onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                      placeholder="เช่น วอร์ดศัลยกรรมกระดูก"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: branding.primaryColor }}
                  className="w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-sm"
                >
                  บันทึกข้อมูลและสิทธิ์ผู้ใช้งาน
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h3 className="font-bold text-slate-800 text-sm mb-4">รายชื่อบุคลากรในระบบ ({usersList.length})</h3>
              <div className="divide-y divide-slate-100">
                {usersList.map(u => (
                  <div key={u.uid} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-800">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email} • {u.department}</div>
                    </div>
                    <select
                      value={u.role}
                      onChange={(e) => handleChangeExistingUserRole(u, e.target.value)}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-bold uppercase bg-slate-50"
                    >
                      <option value="user">USER</option>
                      <option value="supervisor">SUPERVISOR</option>
                      <option value="admin">ADMIN</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: INSTITUTIONAL BRANDING & THEME (ADMIN ONLY) */}
        {activeTab === 'branding' && currentUser.role === 'admin' && (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-100">
              <Building2 className="w-5 h-5 text-slate-700" />
              <h2 className="text-lg font-bold text-slate-800">ตั้งค่าอัตลักษณ์องค์กรและธีมสี (Institutional Branding)</h2>
            </div>

            <form onSubmit={handleSaveBranding} className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div
                  style={{ backgroundColor: brandingDraft.primaryColor }}
                  className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 shadow-inner"
                >
                  {brandingDraft.logoUrl ? (
                    <img src={brandingDraft.logoUrl} alt="Preview" className="w-full h-full object-contain bg-white p-1" />
                  ) : (
                    <Activity className="w-10 h-10 text-white" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <div className="text-sm font-bold text-slate-800">โลโก้สถาบัน / โรงพยาบาล</div>
                  <p className="text-xs text-slate-500 mt-0.5 mb-2.5">รองรับไฟล์ PNG, JPG, SVG (แนะนำพื้นหลังโปร่งใส)</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    <label className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold cursor-pointer flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> อัปโหลดโลโก้
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                    {brandingDraft.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setBrandingDraft({ ...brandingDraft, logoUrl: '' })}
                        className="px-3 py-1.5 rounded-lg text-xs text-red-600 hover:bg-red-50"
                      >
                        ลบรูปโลโก้
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อสถาบัน / โรงพยาบาล *</label>
                  <input
                    type="text"
                    required
                    value={brandingDraft.institutionName}
                    onChange={(e) => setBrandingDraft({ ...brandingDraft, institutionName: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">หน่วยงาน / กลุ่มงาน *</label>
                  <input
                    type="text"
                    required
                    value={brandingDraft.departmentName}
                    onChange={(e) => setBrandingDraft({ ...brandingDraft, departmentName: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">คำขวัญ / คำอธิบายโครงการ DSC</label>
                <input
                  type="text"
                  value={brandingDraft.tagline}
                  onChange={(e) => setBrandingDraft({ ...brandingDraft, tagline: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">โทนสีหลักขององค์กร (Theme Color)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3">
                  {THEME_PRESETS.map(preset => (
                    <button
                      key={preset.color}
                      type="button"
                      onClick={() => setBrandingDraft({ ...brandingDraft, primaryColor: preset.color })}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition ${
                        brandingDraft.primaryColor === preset.color ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200'
                      }`}
                    >
                      <span style={{ backgroundColor: preset.color }} className="w-5 h-5 rounded-full shrink-0" />
                      <span className="text-xs font-medium text-slate-700 truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-600">หรือเลือกสีเอง (Custom Hex):</span>
                  <input
                    type="color"
                    value={brandingDraft.primaryColor}
                    onChange={(e) => setBrandingDraft({ ...brandingDraft, primaryColor: e.target.value })}
                    className="w-10 h-8 rounded cursor-pointer border-0"
                  />
                  <span className="font-mono text-xs text-slate-600 uppercase">{brandingDraft.primaryColor}</span>
                </div>
              </div>

              <button
                type="submit"
                style={{ backgroundColor: brandingDraft.primaryColor }}
                className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-95 transition"
              >
                บันทึกการตั้งค่าองค์กรและใช้สีธีมนี้ทั้งระบบ
              </button>
            </form>
          </div>
        )}
      </main>

      {/* MODAL 1: TWO-IDENTIFIER VERIFICATION */}
      {pendingPatient && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-blue-700 mb-3">
              <UserCheck className="w-7 h-7" />
              <h3 className="text-lg font-bold text-slate-900">ยืนยันตัวตนผู้ป่วย (2 Identifiers)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              กรุณาตรวจสอบ **HN** และ **ชื่อ-นามสกุล** ให้ตรงกับป้ายข้อมือผู้ป่วยก่อนเข้าสู่หน้าบันทึกข้อมูล
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 mb-5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">รหัสประจำตัวผู้ป่วย (HN):</span>
                <span className="font-mono font-bold text-base text-slate-900">{pendingPatient.hn}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">ชื่อ-นามสกุล:</span>
                <span className="font-bold text-base text-slate-900">{pendingPatient.fullName}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-slate-200">
                <span className="text-slate-500">หัตถการ / ข้างที่ผ่าตัด:</span>
                <span className="font-semibold text-blue-800">{pendingPatient.side} (อายุ {pendingPatient.age} ปี)</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => setPendingPatient(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50"
              >
                ยกเลิก (ผิดคน)
              </button>
              <button
                onClick={confirmPatientIdentity}
                style={{ backgroundColor: branding.primaryColor }}
                className="flex-1 py-2.5 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95"
              >
                ยืนยันถูกต้อง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER NEW STANDALONE PATIENT */}
      {showNewPatientModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">ลงทะเบียนผู้ป่วย TKA ใหม่ (Standalone)</h3>
              <button onClick={() => setShowNewPatientModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewPatient} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">รหัส HN *</label>
                <input
                  type="text"
                  required
                  value={newPatientData.hn}
                  onChange={(e) => setNewPatientData({ ...newPatientData, hn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อ-นามสกุลผู้ป่วย *</label>
                <input
                  type="text"
                  required
                  value={newPatientData.fullName}
                  onChange={(e) => setNewPatientData({ ...newPatientData, fullName: e.target.value })}
                  placeholder="เช่น นางสมหญิง รักสุขภาพ"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">อายุ (ปี)</label>
                  <input
                    type="number"
                    value={newPatientData.age}
                    onChange={(e) => setNewPatientData({ ...newPatientData, age: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">เพศ</label>
                  <select
                    value={newPatientData.gender}
                    onChange={(e) => setNewPatientData({ ...newPatientData, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="หญิง">หญิง</option>
                    <option value="ชาย">ชาย</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ข้างที่ผ่าตัด (Side)</label>
                  <select
                    value={newPatientData.side}
                    onChange={(e) => setNewPatientData({ ...newPatientData, side: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="Right TKA">Right TKA (เข่าขวา)</option>
                    <option value="Left TKA">Left TKA (เข่าซ้าย)</option>
                    <option value="Bilateral TKA">Bilateral TKA (สองข้าง)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ผ่าตัด</label>
                  <input
                    type="date"
                    value={newPatientData.surgeryDate}
                    onChange={(e) => setNewPatientData({ ...newPatientData, surgeryDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                style={{ backgroundColor: branding.primaryColor }}
                className="w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-sm mt-2"
              >
                บันทึกและเปิดแฟ้มผู้ป่วย
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
