import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, QrCode, Barcode, UserCheck, Shield, ShieldAlert, ShieldCheck,
  Plus, Edit3, CheckCircle2, AlertTriangle, Activity, Users,
  Settings, LogOut, Download, RefreshCw, Palette, Building2, Upload,
  Lock, FileText, ChevronRight, X, Eye, EyeOff, Database, Wifi, WifiOff,
  BarChart3, Calendar, Filter, Award, TrendingUp, Stethoscope, ClipboardList
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  collection, doc, getDoc, setDoc, addDoc, updateDoc,
  onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { auth, db, isFirebaseConfigured } from './firebase';
import { PDSC_PHASES, PDSC_PARAMETERS, EXCEL_SEED_PATIENTS } from './seedData';

const DEFAULT_BRANDING = {
  institutionName: 'ศูนย์ดูแลผู้ป่วยผ่าตัดเปลี่ยนข้อเข่าเทียม (PDSC TKA/UKA)',
  departmentName: 'กลุ่มงานออร์โธปิดิกส์ • หอผู้ป่วย ฉก. 5/1, มก. 9, มก. 13, มก. 14',
  tagline: 'ระบบจัดเก็บและติดตามคุณภาพการดูแลผู้ป่วยเฉพาะโรค (Disease Specific Care)',
  primaryColor: '#0f4c81',
  logoUrl: ''
};

const DEMO_USERS = [
  { uid: 'demo-user', email: 'nurse01@hospital.go.th', name: 'พว.วิภาดา รักษาดี', role: 'user', department: 'หอผู้ป่วย ฉก. 5/1', active: true },
  { uid: 'demo-sup', email: 'sup01@hospital.go.th', name: 'พว.สุภาพร ตรวจคุณภาพ', role: 'supervisor', department: 'หัวหน้าหอผู้ป่วย / DSC Coordinator', active: true },
  { uid: 'demo-admin', email: 'admin01@hospital.go.th', name: 'อ.นพ.อุกฤษฏ์ / ทีม PDSC', role: 'admin', department: 'ประธานทีม DSC TKA', active: true }
];

const THEME_PRESETS = [
  { name: 'น้ำเงินกรมท่า (Medical Navy)', color: '#0f4c81' },
  { name: 'เขียวการแพทย์ (Clinical Teal)', color: '#0d7377' },
  { name: 'เขียวมรกต (Hospital Green)', color: '#15803d' },
  { name: 'แดงเลือดหมู (Academic Maroon)', color: '#881337' },
  { name: 'ม่วงคราม (Royal Indigo)', color: '#4338ca' },
  { name: 'เทาเข้ม (Modern Slate)', color: '#334155' }
];

const THAI_MONTHS = {
  '01': 'ม.ค.', '02': 'ก.พ.', '03': 'มี.ค.', '04': 'เม.ย.',
  '05': 'พ.ค.', '06': 'มิ.ย.', '07': 'ก.ค.', '08': 'ส.ค.',
  '09': 'ก.ย.', '10': 'ต.ค.', '11': 'พ.ย.', '12': 'ธ.ค.'
};

function formatThaiYearMonth(ym) {
  if (!ym || ym.length < 7) return 'ไม่ระบุวันที่';
  const [y, m] = ym.split('-');
  const beYear = Number(y) < 2400 ? Number(y) + 543 : Number(y);
  return `${THAI_MONTHS[m] || m} ${beYear}`;
}

function formatThaiYear(y) {
  if (!y) return 'ไม่ระบุปี';
  const beYear = Number(y) < 2400 ? Number(y) + 543 : Number(y);
  return `พ.ศ. ${beYear} (${y})`;
}

export default function App() {
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Global Data State
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [parameters, setParameters] = useState(PDSC_PARAMETERS);
  const [patients, setPatients] = useState(EXCEL_SEED_PATIENTS);
  const [usersList, setUsersList] = useState(DEMO_USERS);
  const [isDbEmpty, setIsDbEmpty] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Navigation & Patient Workflow State
  const [activeTab, setActiveTab] = useState('lookup'); // lookup | patient | dashboard | params | users | branding
  const [hnInput, setHnInput] = useState('');
  const [pendingPatient, setPendingPatient] = useState(null);
  const [selectedPatientHn, setSelectedPatientHn] = useState(null);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Assessment Form State (Grouped by PDSC Phase)
  const [selectedPhase, setSelectedPhase] = useState(PDSC_PHASES[0]);
  const [formValues, setFormValues] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [editReason, setEditReason] = useState('');

  // New Patient Form State (Matching ข้อมูลคนไข้ OPD / Ward)
  const [newPatientData, setNewPatientData] = useState({
    hn: '',
    an: '',
    fullName: '',
    gender: 'หญิง',
    dob: '',
    age: '',
    ward: 'ฉก. 5/1',
    admitDate: new Date().toISOString().split('T')[0],
    surgeryDate: new Date().toISOString().split('T')[0],
    operation: 'Bilat TKA',
    robotic: 'No',
    surgeon: 'อ.วิโรจน์'
  });

  // Dashboard Filters State
  const [dashPeriodType, setDashPeriodType] = useState('monthly'); // monthly | yearly | all
  const [dashSelectedYear, setDashSelectedYear] = useState('ALL');
  const [dashSelectedMonth, setDashSelectedMonth] = useState('ALL');
  const [dashSelectedSurgeon, setDashSelectedSurgeon] = useState('ALL');
  const [dashSelectedWard, setDashSelectedWard] = useState('ALL');

  // Admin: New Parameter State
  const [newParam, setNewParam] = useState({
    phase: PDSC_PHASES[6],
    roleGroup: 'ทีมสหสาขา',
    label: '',
    type: 'number',
    unit: '',
    optionsText: '',
    alertRule: '',
    alertMsg: '',
    required: false
  });

  // Admin: New User Form State
  const [newUserForm, setNewUserForm] = useState({
    uid: '', email: '', name: '', role: 'user', department: ''
  });

  // Admin: Branding Draft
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
          const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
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

    const unsubBranding = onSnapshot(doc(db, 'settings', 'branding'), (docSnap) => {
      if (docSnap.exists()) {
        setBranding(docSnap.data());
        setBrandingDraft(docSnap.data());
      } else {
        setIsDbEmpty(true);
      }
    });

    if (!currentUser) return () => unsubBranding();

    const qParams = query(collection(db, 'dsc_parameters'), orderBy('order', 'asc'));
    const unsubParams = onSnapshot(qParams, (snapshot) => {
      if (!snapshot.empty) {
        setParameters(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        setIsDbEmpty(false);
      } else {
        setIsDbEmpty(true);
      }
    });

    const unsubPatients = onSnapshot(collection(db, 'patients'), (snapshot) => {
      if (!snapshot.empty) {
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
      }
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      setUsersList(snapshot.docs.map(d => ({ uid: d.id, ...d.data() })));
    });

    return () => {
      unsubBranding();
      unsubParams();
      unsubPatients();
      unsubUsers();
    };
  }, [currentUser]);

  // 3. Listen to Selected Patient Assessments Real-time
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser || !selectedPatientHn) return;
    const unsubAssess = onSnapshot(
      collection(db, 'patients', selectedPatientHn, 'assessments'),
      (snapshot) => {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setPatients(prev => ({
          ...prev,
          [selectedPatientHn]: {
            ...prev[selectedPatientHn],
            assessments: list
          }
        }));
      }
    );
    return () => unsubAssess();
  }, [selectedPatientHn, currentUser]);

  // 4. Listen to ALL Patient Assessments when opening Dashboard (for real-time KPI aggregation)
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser || activeTab !== 'dashboard') return;
    const unsubs = Object.keys(patients).map(hn =>
      onSnapshot(collection(db, 'patients', hn, 'assessments'), (snapshot) => {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setPatients(prev => ({
          ...prev,
          [hn]: { ...prev[hn], assessments: list }
        }));
      })
    );
    return () => unsubs.forEach(u => u());
  }, [activeTab, currentUser]);

  // 5. QR Scanner Effect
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

  // Seed Initial PDSC Structure + 19 Real Excel Patients to Firestore
  const handleSeedAndImportExcel = async (includePatients = true) => {
    if (!isFirebaseConfigured) {
      setParameters(PDSC_PARAMETERS);
      if (includePatients) setPatients(EXCEL_SEED_PATIENTS);
      showToast('โหลดโครงสร้าง PDSC และข้อมูลคนไข้ 19 รายเรียบร้อย (Demo)');
      return;
    }

    setIsImporting(true);
    try {
      await setDoc(doc(db, 'settings', 'branding'), DEFAULT_BRANDING);
      for (const p of PDSC_PARAMETERS) {
        const { id, ...rest } = p;
        await setDoc(doc(db, 'dsc_parameters', id), rest);
      }
      if (currentUser) {
        await setDoc(doc(db, 'users', currentUser.uid), {
          email: currentUser.email,
          name: currentUser.name,
          role: 'admin',
          department: currentUser.department || 'ผู้ดูแลระบบ PDSC',
          active: true
        }, { merge: true });
      }

      if (includePatients) {
        for (const [hn, pData] of Object.entries(EXCEL_SEED_PATIENTS)) {
          const { assessments, ...patientFields } = pData;
          await setDoc(doc(db, 'patients', hn), patientFields);
          for (const assess of assessments) {
            const { id: assessId, ...assessFields } = assess;
            await setDoc(doc(db, 'patients', hn, 'assessments', assessId), assessFields);
          }
        }
      }

      setIsDbEmpty(false);
      showToast(
        includePatients
          ? 'ตั้งค่าโครงสร้าง PDSC และนำเข้าข้อมูลคนไข้จริง 19 รายจาก Excel สำเร็จ!'
          : 'สร้างโครงสร้างตัวชี้วัด PDSC ตั้งต้นสำเร็จ!'
      );
    } catch (err) {
      showToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
    } finally {
      setIsImporting(false);
    }
  };

  // Auth Handlers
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
    if (isFirebaseConfigured) await signOut(auth);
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
        an: '',
        fullName: '',
        gender: 'หญิง',
        dob: '',
        age: '',
        ward: 'ฉก. 5/1',
        admitDate: new Date().toISOString().split('T')[0],
        surgeryDate: new Date().toISOString().split('T')[0],
        operation: 'Bilat TKA',
        robotic: 'No',
        surgeon: 'อ.วิโรจน์'
      });
      setShowNewPatientModal(true);
    }
  };

  const confirmPatientIdentity = () => {
    setSelectedPatientHn(pendingPatient.hn);
    setPendingPatient(null);
    setHnInput('');
    setActiveTab('patient');
    resetAssessmentForm(PDSC_PHASES[0]);
  };

  const handleCreateNewPatient = async (e) => {
    e.preventDefault();
    const hn = newPatientData.hn.trim();
    if (!hn || !newPatientData.fullName.trim()) return;

    const patientPayload = {
      hn,
      an: newPatientData.an.trim(),
      fullName: newPatientData.fullName.trim(),
      gender: newPatientData.gender,
      dob: newPatientData.dob,
      age: Number(newPatientData.age) || 0,
      ward: newPatientData.ward,
      admitDate: newPatientData.admitDate,
      surgeryDate: newPatientData.surgeryDate,
      operation: newPatientData.operation,
      robotic: newPatientData.robotic,
      surgeon: newPatientData.surgeon,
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
    resetAssessmentForm(PDSC_PHASES[0]);
  };

  // Assessment Form & Alert Checking
  const resetAssessmentForm = (phaseOverride) => {
    const targetPhase = phaseOverride || selectedPhase;
    const initial = {};
    parameters
      .filter(p => p.isActive && (p.phase || PDSC_PHASES[0]) === targetPhase)
      .forEach(p => {
        initial[p.id] = p.type === 'select' && p.options?.length ? p.options[0] : '';
      });
    setFormValues(initial);
    setEditingRecord(null);
    setEditReason('');
  };

  const handlePhaseChange = (newPhase) => {
    setSelectedPhase(newPhase);
    resetAssessmentForm(newPhase);
  };

  const checkClinicalAlerts = (values, phaseName) => {
    const alerts = [];
    parameters
      .filter(p => p.isActive && p.alertRule && (!phaseName || p.phase === phaseName))
      .forEach(p => {
        const val = values[p.id];
        if (val === '' || val === undefined || val === null) return;
        const [op, threshold] = p.alertRule.split(':');
        if (op === 'gt' && Number(val) > Number(threshold)) alerts.push(p.alertMsg);
        if (op === 'lt' && Number(val) < Number(threshold)) alerts.push(p.alertMsg);
        if (op === 'eq' && String(val) === threshold) alerts.push(p.alertMsg);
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
        phase: selectedPhase,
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
          showToast(`บันทึกข้อมูลระยะ "${selectedPhase}" แบบ Real-time เรียบร้อย`);
        } catch (err) {
          showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        const newRec = { ...recordPayload, id: 'rec-' + Date.now() };
        setPatients(prev => {
          const p = prev[selectedPatientHn];
          return { ...prev, [selectedPatientHn]: { ...p, assessments: [newRec, ...(p.assessments || [])] } };
        });
        showToast(`บันทึกข้อมูลระยะ "${selectedPhase}" เรียบร้อย (Demo)`);
      }
    }

    resetAssessmentForm(selectedPhase);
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
      phase: newParam.phase,
      roleGroup: newParam.roleGroup.trim() || 'ทีมสหสาขา',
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

    setNewParam({ ...newParam, label: '', unit: '', optionsText: '', alertRule: '', alertMsg: '', required: false });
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
    reader.onload = () => setBrandingDraft(prev => ({ ...prev, logoUrl: reader.result }));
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

  // ==========================================
  // DASHBOARD ANALYTICS AGGREGATION (MONTHLY & YEARLY)
  // ==========================================
  const dashboardStats = useMemo(() => {
    const allList = Object.values(patients);

    // Extract available Years, Months, Surgeons, Wards
    const yearsSet = new Set();
    const monthsSet = new Set();
    const surgeonsSet = new Set();
    const wardsSet = new Set();

    allList.forEach(p => {
      const refDate = p.admitDate || p.surgeryDate || '';
      if (refDate.length >= 4) yearsSet.add(refDate.slice(0, 4));
      if (refDate.length >= 7) monthsSet.add(refDate.slice(0, 7));
      if (p.surgeon) surgeonsSet.add(p.surgeon);
      if (p.ward) wardsSet.add(p.ward);
    });

    // Filter patients according to selected dashboard filters
    const filtered = allList.filter(p => {
      const refDate = p.admitDate || p.surgeryDate || '';
      if (dashSelectedYear !== 'ALL' && !refDate.startsWith(dashSelectedYear)) return false;
      if (dashPeriodType === 'monthly' && dashSelectedMonth !== 'ALL' && !refDate.startsWith(dashSelectedMonth)) return false;
      if (dashSelectedSurgeon !== 'ALL' && p.surgeon !== dashSelectedSurgeon) return false;
      if (dashSelectedWard !== 'ALL' && p.ward !== dashSelectedWard) return false;
      return true;
    });

    // KPI Calculations
    let kpiCount = 0;
    let postponeCount = 0;
    const painScores = [];
    const walkDays = [];
    let walkWithin2Days = 0;
    let romEvaluated = 0;
    let romPassed = 0;
    let dvtCount = 0;
    const losDays = [];
    let losInGoal = 0;
    const satScores = [];
    let eduOpdCount = 0;
    let eduTotalCount = 0;

    // Groupings for Charts
    const monthlyMap = {};
    const yearlyMap = {};
    const opMap = {};
    const surgeonMap = {};
    const wardMap = {};

    filtered.forEach(p => {
      const refDate = p.admitDate || p.surgeryDate || '';
      const ym = refDate.length >= 7 ? refDate.slice(0, 7) : 'Unknown';
      const yr = refDate.length >= 4 ? refDate.slice(0, 4) : 'Unknown';

      if (!monthlyMap[ym]) monthlyMap[ym] = { key: ym, label: formatThaiYearMonth(ym), total: 0, bilat: 0, uni: 0, dvt: 0, losList: [] };
      if (!yearlyMap[yr]) yearlyMap[yr] = { key: yr, label: formatThaiYear(yr), total: 0, bilat: 0, uni: 0, dvt: 0, losList: [] };

      monthlyMap[ym].total += 1;
      yearlyMap[yr].total += 1;

      const op = p.operation || 'ไม่ระบุ';
      opMap[op] = (opMap[op] || 0) + 1;
      if (op.toLowerCase().includes('bilat')) {
        monthlyMap[ym].bilat += 1;
        yearlyMap[yr].bilat += 1;
      } else {
        monthlyMap[ym].uni += 1;
        yearlyMap[yr].uni += 1;
      }

      const surg = p.surgeon || 'ไม่ระบุ';
      surgeonMap[surg] = (surgeonMap[surg] || 0) + 1;

      const w = p.ward || 'ไม่ระบุ';
      wardMap[w] = (wardMap[w] || 0) + 1;

      // Find KPI assessment
      const kpiAssess = (p.assessments || []).find(a => (a.phase || '').includes('KPI'));
      if (kpiAssess && kpiAssess.values) {
        const v = kpiAssess.values;
        kpiCount += 1;
        if (v.kpi_postpone === 'Yes') postponeCount += 1;

        if (v.kpi_pain !== '' && v.kpi_pain !== undefined && v.kpi_pain !== null) {
          painScores.push(Number(v.kpi_pain));
        }
        if (v.kpi_walk_day !== '' && v.kpi_walk_day !== undefined && v.kpi_walk_day !== null) {
          const wd = Number(v.kpi_walk_day);
          walkDays.push(wd);
          if (wd <= 2) walkWithin2Days += 1;
        }
        if (v.kpi_flex_rt || v.kpi_flex_lt) {
          romEvaluated += 1;
          const rtOk = !v.kpi_flex_rt || v.kpi_flex_rt === '-' || v.kpi_flex_rt !== '<90';
          const ltOk = !v.kpi_flex_lt || v.kpi_flex_lt === '-' || v.kpi_flex_lt !== '<90';
          const extRtOk = !v.kpi_ext_rt || v.kpi_ext_rt === '-' || v.kpi_ext_rt === 'สุด';
          const extLtOk = !v.kpi_ext_lt || v.kpi_ext_lt === '-' || v.kpi_ext_lt === 'สุด';
          if (rtOk && ltOk && extRtOk && extLtOk) romPassed += 1;
        }
        if (v.kpi_dvt === 'Yes') {
          dvtCount += 1;
          monthlyMap[ym].dvt += 1;
          yearlyMap[yr].dvt += 1;
        }
        if (v.kpi_los !== '' && v.kpi_los !== undefined && v.kpi_los !== null) {
          const los = Number(v.kpi_los);
          losDays.push(los);
          monthlyMap[ym].losList.push(los);
          yearlyMap[yr].losList.push(los);
          if (los >= 5 && los <= 7) losInGoal += 1;
        }
        if (v.kpi_satisfaction !== '' && v.kpi_satisfaction !== undefined && v.kpi_satisfaction !== null) {
          satScores.push(Number(v.kpi_satisfaction));
        }
        if (v.kpi_edu_source === 'OPD' || v.kpi_edu_source === 'IPD') {
          eduTotalCount += 1;
          if (v.kpi_edu_source === 'OPD') eduOpdCount += 1;
        }
      }
    });

    const monthlySeries = Object.values(monthlyMap)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(m => ({
        ...m,
        avgLos: m.losList.length ? (m.losList.reduce((a, b) => a + b, 0) / m.losList.length).toFixed(1) : '-'
      }));

    const yearlySeries = Object.values(yearlyMap)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(y => ({
        ...y,
        avgLos: y.losList.length ? (y.losList.reduce((a, b) => a + b, 0) / y.losList.length).toFixed(1) : '-'
      }));

    const avgPain = painScores.length ? (painScores.reduce((a, b) => a + b, 0) / painScores.length).toFixed(2) : '-';
    const painPassRate = painScores.length ? Math.round((painScores.filter(x => x <= 4).length / painScores.length) * 100) : 0;
    const walkPassRate = walkDays.length ? Math.round((walkWithin2Days / walkDays.length) * 100) : 0;
    const romPassRate = romEvaluated ? Math.round((romPassed / romEvaluated) * 100) : 0;
    const dvtRate = kpiCount ? ((dvtCount / kpiCount) * 100).toFixed(1) : '0.0';
    const avgLos = losDays.length ? (losDays.reduce((a, b) => a + b, 0) / losDays.length).toFixed(1) : '-';
    const avgSat = satScores.length ? (satScores.reduce((a, b) => a + b, 0) / satScores.length).toFixed(1) : '-';
    const eduOpdRate = eduTotalCount ? Math.round((eduOpdCount / eduTotalCount) * 100) : 0;

    return {
      totalPatients: filtered.length,
      filteredPatients: filtered,
      kpiCount,
      postponeCount,
      avgPain,
      painPassRate,
      walkWithin2Days,
      walkTotal: walkDays.length,
      walkPassRate,
      romPassed,
      romEvaluated,
      romPassRate,
      dvtCount,
      dvtRate,
      avgLos,
      losInGoal,
      losTotal: losDays.length,
      avgSat,
      satTotal: satScores.length,
      eduOpdCount,
      eduTotalCount,
      eduOpdRate,
      monthlySeries,
      yearlySeries,
      opBreakdown: Object.entries(opMap).sort((a, b) => b[1] - a[1]),
      surgeonBreakdown: Object.entries(surgeonMap).sort((a, b) => b[1] - a[1]),
      wardBreakdown: Object.entries(wardMap).sort((a, b) => b[1] - a[1]),
      availableYears: Array.from(yearsSet).sort(),
      availableMonths: Array.from(monthsSet).sort(),
      availableSurgeons: Array.from(surgeonsSet).sort(),
      availableWards: Array.from(wardsSet).sort()
    };
  }, [patients, dashPeriodType, dashSelectedYear, dashSelectedMonth, dashSelectedSurgeon, dashSelectedWard]);

  // Export CSV (Patient or Dashboard Summary)
  const handleExportPatientCsv = (patientObj) => {
    if (currentUser.role === 'user') {
      showToast('เฉพาะ Supervisor และ Admin เท่านั้นที่ Export ข้อมูลได้', 'error');
      return;
    }
    const headers = ['Institution', 'HN', 'AN', 'FullName', 'Gender', 'Age', 'Ward', 'AdmitDate', 'SurgeryDate', 'Operation', 'Robotic', 'Surgeon', 'Phase', 'RecordedAt', 'RecordedBy', 'VerifiedBy', 'DetailsJSON'];
    const rows = (patientObj.assessments || []).map(rec => [
      `"${branding.institutionName}"`,
      `"${patientObj.hn}"`,
      `"${patientObj.an || ''}"`,
      `"${patientObj.fullName}"`,
      `"${patientObj.gender}"`,
      `"${patientObj.age}"`,
      `"${patientObj.ward || ''}"`,
      `"${patientObj.admitDate || ''}"`,
      `"${patientObj.surgeryDate || ''}"`,
      `"${patientObj.operation || ''}"`,
      `"${patientObj.robotic || 'No'}"`,
      `"${patientObj.surgeon || ''}"`,
      `"${rec.phase || ''}"`,
      `"${rec.createdAt}"`,
      `"${rec.recordedBy}"`,
      `"${rec.verifiedBy || 'Pending'}"`,
      `"${JSON.stringify(rec.values || {}).replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PDSC_Patient_${patientObj.hn}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`ส่งออกข้อมูลของ HN ${patientObj.hn} เรียบร้อย`);
  };

  const handleExportDashboardCsv = () => {
    const headers = ['HN', 'AN', 'ชื่อ-นามสกุล', 'เพศ', 'อายุ', 'วอร์ด', 'วันAdmit', 'วันผ่าตัด', 'Operation', 'Robotic', 'อาจารย์แพทย์', 'งด/เลื่อน', 'PainScore', 'WalkDay', 'งอเข่าRt', 'งอเข่าLt', 'เหยียดRt', 'เหยียดLt', 'DVT/PE', 'LOS(วัน)', '%พึงพอใจ', 'แหล่งให้ข้อมูล', 'หมายเหตุ'];
    const rows = dashboardStats.filteredPatients.map(p => {
      const k = (p.assessments || []).find(a => (a.phase || '').includes('KPI'))?.values || {};
      return [
        `"${p.hn}"`, `"${p.an || ''}"`, `"${p.fullName}"`, `"${p.gender}"`, `"${p.age}"`,
        `"${p.ward || ''}"`, `"${p.admitDate || ''}"`, `"${p.surgeryDate || ''}"`,
        `"${p.operation || ''}"`, `"${p.robotic || 'No'}"`, `"${p.surgeon || ''}"`,
        `"${k.kpi_postpone ?? ''}"`, `"${k.kpi_pain ?? ''}"`, `"${k.kpi_walk_day ?? ''}"`,
        `"${k.kpi_flex_rt ?? ''}"`, `"${k.kpi_flex_lt ?? ''}"`, `"${k.kpi_ext_rt ?? ''}"`, `"${k.kpi_ext_lt ?? ''}"`,
        `"${k.kpi_dvt ?? ''}"`, `"${k.kpi_los ?? ''}"`, `"${k.kpi_satisfaction ?? ''}"`,
        `"${k.kpi_edu_source ?? ''}"`, `"${(k.kpi_note || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PDSC_KPI_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('ส่งออกรายงานสรุปผล KPI ทั้งหมดเรียบร้อย');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-700" />
          <p className="text-slate-600 font-medium">กำลังเชื่อมต่อระบบ PDSC TKA/UKA CareTrack...</p>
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
                <><WifiOff className="w-3.5 h-3.5 text-amber-300" /> <span>Local Demo Mode (พร้อมข้อมูลจริง 19 ราย)</span></>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-5 text-center">
              <h2 className="text-lg font-bold text-slate-800">เข้าสู่ระบบติดตามคุณภาพ PDSC</h2>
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
  const activePhaseParams = parameters.filter(p => p.isActive && (p.phase || PDSC_PHASES[0]) === selectedPhase);
  const activeAlerts = checkClinicalAlerts(formValues, selectedPhase);

  // Group current phase parameters by roleGroup (แพทย์, พยาบาล, นักกายภาพ, เภสัชกร)
  const groupedPhaseParams = activePhaseParams.reduce((acc, param) => {
    const grp = param.roleGroup || 'ทั่วไป';
    if (!acc[grp]) acc[grp] = [];
    acc[grp].push(param);
    return acc;
  }, {});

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

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition ${
                activeTab === 'dashboard' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" /> Dashboard สถิติรายเดือน/ปี
            </button>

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

      {/* Firebase Setup & Excel Import Banner (Admin) */}
      {isFirebaseConfigured && currentUser.role === 'admin' && (isDbEmpty || Object.keys(patients).length <= 2) && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-900 text-xs sm:text-sm">
              <Database className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                พร้อมอัปเกรดโครงสร้าง PDSC Care Pathway ทั้ง 8 ระยะ และนำเข้าข้อมูลผู้ป่วยจริงทั้ง 19 รายจากไฟล์ Excel ขึ้น Firebase
              </span>
            </div>
            <button
              disabled={isImporting}
              onClick={() => handleSeedAndImportExcel(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm shrink-0 flex items-center gap-1.5"
            >
              {isImporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{isImporting ? 'กำลังนำเข้าข้อมูล...' : 'อัปเกรดโครงสร้าง & นำเข้าข้อมูล 19 รายจาก Excel'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">

        {/* ==========================================
            TAB 1: PATIENT LOOKUP & TWO-IDENTIFIER VERIFICATION
           ========================================== */}
        {activeTab === 'lookup' && (
          <div className="max-w-3xl mx-auto space-y-6">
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
                    placeholder="ระบุหรือยิงบาร์โค้ด HN เช่น 640036689..."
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

              {showQrScanner && (
                <div className="mt-5 p-4 bg-slate-900 rounded-xl text-white">
                  <div className="text-xs text-center mb-2 text-slate-300">ส่องกล้องไปที่ QR Code หรือ Barcode บนป้ายข้อมือคนไข้</div>
                  <div id="qr-reader-container" className="w-full max-w-sm mx-auto overflow-hidden rounded-lg bg-white text-slate-900" />
                </div>
              )}

              {/* Quick Barcode Sample Pills */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Barcode className="w-4 h-4 text-slate-400" />
                <span>ตัวอย่าง HN ในระบบ:</span>
                {Object.keys(patients).slice(0, 5).map(sampleHn => (
                  <button
                    key={sampleHn}
                    onClick={() => handleLookupHn(sampleHn)}
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 font-mono font-semibold text-slate-700"
                  >
                    {sampleHn}
                  </button>
                ))}
              </div>
            </div>

            {/* Registered PDSC Patients Directory */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">
                  รายชื่อผู้ป่วยในระบบติดตาม PDSC ({Object.keys(patients).length} ราย)
                </h3>
                <button
                  onClick={() => {
                    setNewPatientData({
                      hn: '', an: '', fullName: '', gender: 'หญิง', dob: '', age: '',
                      ward: 'ฉก. 5/1', admitDate: new Date().toISOString().split('T')[0],
                      surgeryDate: new Date().toISOString().split('T')[0],
                      operation: 'Bilat TKA', robotic: 'No', surgeon: 'อ.วิโรจน์'
                    });
                    setShowNewPatientModal(true);
                  }}
                  className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> ลงทะเบียนผู้ป่วยใหม่
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto pr-1">
                {Object.values(patients).map(p => (
                  <div
                    key={p.hn}
                    onClick={() => setPendingPatient(p)}
                    className="py-3 px-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">HN {p.hn}</span>
                        {p.an && <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">AN {p.an}</span>}
                        <span className="font-semibold text-sm text-slate-800">{p.fullName}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">{p.operation}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        วอร์ด: <strong className="text-slate-700">{p.ward || '-'}</strong> • แพทย์: <strong className="text-slate-700">{p.surgeon || '-'}</strong> • อายุ {p.age} ปี • Admit: {p.admitDateBE || p.admitDate}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: PATIENT CLINICAL RECORD (8 PDSC PHASES)
           ========================================== */}
        {activeTab === 'patient' && selectedPatient && (
          <div className="space-y-6">
            {/* Sticky Patient Identity Banner (Matching ข้อมูลคนไข้ OPD & Ward) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span style={{ backgroundColor: branding.primaryColor }} className="text-white font-mono text-xs font-bold px-2.5 py-1 rounded-lg">
                    HN: {selectedPatient.hn}
                  </span>
                  {selectedPatient.an && (
                    <span className="bg-slate-100 text-slate-700 font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200">
                      AN: {selectedPatient.an}
                    </span>
                  )}
                  <h2 className="text-lg font-bold text-slate-900">{selectedPatient.fullName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                    {selectedPatient.operation} {selectedPatient.robotic === 'Yes' ? '(Robotic)' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-1.5">
                  <span>เพศ: <strong>{selectedPatient.gender}</strong> ({selectedPatient.age} ปี)</span>
                  <span>วอร์ด: <strong>{selectedPatient.ward || '-'}</strong></span>
                  <span>อาจารย์แพทย์: <strong>{selectedPatient.surgeon || '-'}</strong></span>
                  <span>วัน Admit: <strong>{selectedPatient.admitDateBE || selectedPatient.admitDate || '-'}</strong></span>
                  <span>วันผ่าตัด: <strong>{selectedPatient.surgeryDateBE || selectedPatient.surgeryDate || '-'}</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(currentUser.role === 'supervisor' || currentUser.role === 'admin') && (
                  <button
                    onClick={() => handleExportPatientCsv(selectedPatient)}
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

            {/* 8 PDSC Care Pathway Stage Selector Pills */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-3">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2 mb-2">
                เลือกระยะการดูแลตามแนวทาง PDSC (Care Pathway Stage):
              </div>
              <div className="flex overflow-x-auto gap-1.5 pb-1">
                {PDSC_PHASES.map((phaseName, idx) => {
                  const hasData = (selectedPatient.assessments || []).some(a => (a.phase || a.values?.phase) === phaseName);
                  const isSelected = selectedPhase === phaseName;
                  return (
                    <button
                      key={phaseName}
                      type="button"
                      onClick={() => handlePhaseChange(phaseName)}
                      style={isSelected ? { backgroundColor: branding.primaryColor } : {}}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 border transition ${
                        isSelected
                          ? 'text-white border-transparent shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {idx + 1}
                      </span>
                      <span>{phaseName}</span>
                      {hasData && (
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-300' : 'text-emerald-600'}`} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Multidisciplinary Assessment Input Form */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">
                        {editingRecord ? `แก้ไขข้อมูล: ${selectedPhase}` : `บันทึกข้อมูล: ${selectedPhase}`}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">แยกตามบทบาททีมสหสาขาวิชาชีพ</p>
                    </div>
                    {editingRecord && (
                      <button onClick={() => resetAssessmentForm(selectedPhase)} className="text-xs text-slate-500 hover:text-slate-800">
                        ยกเลิกแก้ไข
                      </button>
                    )}
                  </div>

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

                  <form onSubmit={handleSaveAssessment} className="space-y-4">
                    {Object.entries(groupedPhaseParams).map(([roleGroup, groupParams]) => (
                      <div key={roleGroup} className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
                        <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-blue-700" />
                          <span>{roleGroup}</span>
                        </div>

                        {groupParams.map(param => (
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
                                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-600"
                              />
                            ) : (
                              <input
                                type="text"
                                required={param.required}
                                value={formValues[param.id] ?? ''}
                                onChange={(e) => setFormValues({ ...formValues, [param.id]: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-blue-600"
                              />
                            )}
                          </div>
                        ))}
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
                          placeholder="ระบุเหตุผลที่แก้ไขข้อมูล..."
                          className="w-full px-3 py-2 border border-red-300 rounded-lg text-xs bg-white"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      style={{ backgroundColor: branding.primaryColor }}
                      className="w-full py-2.5 px-4 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95 transition"
                    >
                      {editingRecord ? 'บันทึกการแก้ไข & ลง Audit Log' : `บันทึกข้อมูล "${selectedPhase}"`}
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Real-time Assessment Timeline */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm">
                    ประวัติการติดตามผลทุกช่วงเวลา ({(selectedPatient.assessments || []).length} รายการ)
                  </h3>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Real-time Sync
                  </span>
                </div>

                {(selectedPatient.assessments || []).length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-400 text-sm">
                    ยังไม่มีข้อมูลการประเมินสำหรับผู้ป่วยรายนี้
                  </div>
                ) : (
                  (selectedPatient.assessments || []).map(rec => {
                    const recPhase = rec.phase || rec.values?.phase || 'การประเมิน';
                    const recParams = parameters.filter(p => p.isActive && (p.phase === recPhase || rec.values?.[p.id] !== undefined));
                    const recAlerts = checkClinicalAlerts(rec.values || {}, recPhase);

                    return (
                      <div key={rec.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <div>
                            <span className="font-bold text-sm text-slate-900">{recPhase}</span>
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
                                  setSelectedPhase(recPhase);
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

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          {recParams.map(p => {
                            const val = rec.values?.[p.id];
                            if (val === undefined || val === '') return null;
                            return (
                              <div key={p.id} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                <div className="text-slate-400 text-[10px]">{p.roleGroup}</div>
                                <div className="text-slate-600 text-[11px] font-medium truncate" title={p.label}>{p.label}</div>
                                <div className={`font-bold mt-0.5 ${
                                  val === 'Yes' ? 'text-emerald-700' : val === 'No' ? 'text-slate-700' : 'text-slate-900'
                                }`}>
                                  {val} {p.unit}
                                </div>
                              </div>
                            );
                          })}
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

        {/* ==========================================
            TAB 3: EXECUTIVE & CLINICAL ANALYTICS DASHBOARD (MONTHLY / YEARLY)
           ========================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Header & Filter Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-6 h-6" style={{ color: branding.primaryColor }} />
                    <h2 className="text-lg font-bold text-slate-900">Dashboard สรุปผลสถิติและตัวชี้วัดคุณภาพ PDSC TKA/UKA</h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    วิเคราะห์ข้อมูลผู้ป่วยผ่าตัดเปลี่ยนข้อเข่าเทียมรายเดือนและรายปี เทียบกับเกณฑ์เป้าหมาย (KPI Goals)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Period Mode Switcher */}
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                    <button
                      onClick={() => { setDashPeriodType('monthly'); setDashSelectedMonth('ALL'); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        dashPeriodType === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      มุมมองรายเดือน
                    </button>
                    <button
                      onClick={() => { setDashPeriodType('yearly'); setDashSelectedMonth('ALL'); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        dashPeriodType === 'yearly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      มุมมองรายปี
                    </button>
                  </div>

                  <button
                    onClick={handleExportDashboardCsv}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export รายงาน Excel (CSV)
                  </button>
                </div>
              </div>

              {/* Filter Selectors */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> ปีงบประมาณ / ปี พ.ศ.
                  </label>
                  <select
                    value={dashSelectedYear}
                    onChange={(e) => { setDashSelectedYear(e.target.value); setDashSelectedMonth('ALL'); }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-slate-50"
                  >
                    <option value="ALL">ทุกปีทั้งหมด ({dashboardStats.availableYears.length} ปี)</option>
                    {dashboardStats.availableYears.map(y => (
                      <option key={y} value={y}>{formatThaiYear(y)}</option>
                    ))}
                  </select>
                </div>

                {dashPeriodType === 'monthly' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                      <Filter className="w-3 h-3" /> เลือกเดือนเฉพาะเจาะจง
                    </label>
                    <select
                      value={dashSelectedMonth}
                      onChange={(e) => setDashSelectedMonth(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-slate-50"
                    >
                      <option value="ALL">แสดงทุกเดือนในกราฟ</option>
                      {dashboardStats.availableMonths
                        .filter(m => dashSelectedYear === 'ALL' || m.startsWith(dashSelectedYear))
                        .map(m => (
                          <option key={m} value={m}>{formatThaiYearMonth(m)}</option>
                        ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">อาจารย์แพทย์ผู้ผ่าตัด</label>
                  <select
                    value={dashSelectedSurgeon}
                    onChange={(e) => setDashSelectedSurgeon(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-slate-50"
                  >
                    <option value="ALL">อาจารย์แพทย์ทุกท่าน</option>
                    {dashboardStats.availableSurgeons.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">หอผู้ป่วย (Ward)</label>
                  <select
                    value={dashSelectedWard}
                    onChange={(e) => setDashSelectedWard(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-slate-50"
                  >
                    <option value="ALL">ทุกหอผู้ป่วย</option>
                    {dashboardStats.availableWards.map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 8 KPI Goal Scorecards (Matching Sheet KPI Goals) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {/* Card 1: Total Cases & Postpone */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">ผู้ป่วยผ่าตัดทั้งหมด</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                    เลื่อนผ่าตัด: {dashboardStats.postponeCount} (Goal=0)
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.totalPatients} <span className="text-xs font-normal text-slate-500">ราย</span></div>
                <div className="text-[11px] text-slate-500 mt-1">ประเมิน KPI แล้ว {dashboardStats.kpiCount} ราย</div>
              </div>

              {/* Card 2: Pain Score */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Pain Score เฉลี่ย</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">Goal ≤ 4</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.avgPain} <span className="text-xs font-normal text-slate-500">คะแนน</span></div>
                <div className="text-[11px] text-emerald-700 font-medium mt-1">ผ่านเกณฑ์ ≤ 4 คะแนน: {dashboardStats.painPassRate}%</div>
              </div>

              {/* Card 3: Walk within 2 Days */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">เดินได้ภายใน 2 วัน</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">Goal ≤ 2 วัน</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.walkPassRate}%</div>
                <div className="text-[11px] text-slate-500 mt-1">{dashboardStats.walkWithin2Days} จาก {dashboardStats.walkTotal} ราย</div>
              </div>

              {/* Card 4: ROM Flexion >= 90 & Full Extension */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">งอเข่า ≥90° / เหยียดสุด</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">Goal 100%</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.romPassRate}%</div>
                <div className="text-[11px] text-slate-500 mt-1">ผ่านเกณฑ์ก่อนกลับบ้าน {dashboardStats.romPassed}/{dashboardStats.romEvaluated} ราย</div>
              </div>

              {/* Card 5: Length of Stay */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">วันนอนเฉลี่ย (LOS)</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">Goal 5-7 วัน</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.avgLos} <span className="text-xs font-normal text-slate-500">วัน</span></div>
                <div className="text-[11px] text-slate-500 mt-1">อยู่ในเกณฑ์ 5-7 วัน: {dashboardStats.losInGoal}/{dashboardStats.losTotal} ราย</div>
              </div>

              {/* Card 6: DVT / PE Rate */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">อัตราเกิด DVT / PE</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">Goal &lt; 1%</span>
                </div>
                <div className={`text-2xl font-extrabold mt-2 ${dashboardStats.dvtCount > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {dashboardStats.dvtRate}%
                </div>
                <div className="text-[11px] text-slate-500 mt-1">พบภาวะแทรกซ้อน {dashboardStats.dvtCount} ราย</div>
              </div>

              {/* Card 7: Patient Satisfaction */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">ความพึงพอใจเฉลี่ย</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">Goal &gt; 80%</span>
                </div>
                <div className="text-2xl font-extrabold text-emerald-700 mt-2">{dashboardStats.avgSat}%</div>
                <div className="text-[11px] text-slate-500 mt-1">จากแบบประเมิน {dashboardStats.satTotal} ราย</div>
              </div>

              {/* Card 8: OPD Education Rate */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">ให้ข้อมูลตั้งแต่ OPD</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700">Goal 100%</span>
                </div>
                <div className="text-2xl font-extrabold text-slate-900 mt-2">{dashboardStats.eduOpdRate}%</div>
                <div className="text-[11px] text-slate-500 mt-1">OPD {dashboardStats.eduOpdCount} / IPD {dashboardStats.eduTotalCount - dashboardStats.eduOpdCount} ราย</div>
              </div>
            </div>

            {/* Interactive Bar Charts Section: Monthly / Yearly Volume + Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary Chart: Monthly or Yearly Case Volume */}
              <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-blue-700" />
                      <span>
                        {dashPeriodType === 'monthly'
                          ? 'สถิติจำนวนผู้ป่วยผ่าตัดข้อเข่าเทียมรายเดือน (Monthly Volume)'
                          : 'สถิติจำนวนผู้ป่วยผ่าตัดข้อเข่าเทียมรายปี (Yearly Volume)'}
                      </span>
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mb-5">
                    เปรียบเทียบจำนวนเคสผ่าตัด 2 ข้าง (Bilat TKA) และผ่าตัดข้างเดียว (Unilateral TKA/UKA)
                  </p>

                  {(() => {
                    const series = dashPeriodType === 'monthly' ? dashboardStats.monthlySeries : dashboardStats.yearlySeries;
                    if (series.length === 0) {
                      return <div className="py-16 text-center text-xs text-slate-400">ไม่พบข้อมูลในช่วงเวลาที่เลือก</div>;
                    }
                    const maxVal = Math.max(...series.map(s => s.total), 1);
                    return (
                      <div className="space-y-4">
                        <div className="h-56 flex items-end justify-around gap-3 pt-6 pb-2 px-3 bg-slate-50/70 rounded-xl border border-slate-100">
                          {series.map(item => {
                            const totalHeightPct = Math.round((item.total / maxVal) * 100);
                            const bilatPct = item.total ? Math.round((item.bilat / item.total) * 100) : 0;
                            const uniPct = 100 - bilatPct;

                            return (
                              <div key={item.key} className="flex-1 max-w-[90px] flex flex-col items-center group">
                                <div className="text-xs font-extrabold text-slate-800 mb-1.5">
                                  {item.total} ราย
                                </div>
                                <div
                                  style={{ height: `${Math.max(totalHeightPct * 1.6, 20)}px` }}
                                  className="w-full rounded-t-xl overflow-hidden shadow-sm flex flex-col justify-end transition-all duration-300 group-hover:opacity-90"
                                  title={`${item.label}: ทั้งหมด ${item.total} ราย (Bilat ${item.bilat}, ข้างเดียว ${item.uni}, LOS เฉลี่ย ${item.avgLos} วัน)`}
                                >
                                  {item.uni > 0 && (
                                    <div
                                      style={{ height: `${uniPct}%` }}
                                      className="bg-sky-400 w-full flex items-center justify-center text-[10px] font-bold text-white"
                                    >
                                      {item.uni}
                                    </div>
                                  )}
                                  {item.bilat > 0 && (
                                    <div
                                      style={{ height: `${bilatPct}%`, backgroundColor: branding.primaryColor }}
                                      className="w-full flex items-center justify-center text-[10px] font-bold text-white"
                                    >
                                      {item.bilat}
                                    </div>
                                  )}
                                </div>
                                <div className="text-[11px] font-bold text-slate-700 mt-2 text-center">{item.label}</div>
                                <div className="text-[10px] text-slate-400">LOS {item.avgLos}d</div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-600 pt-1">
                          <div className="flex items-center gap-1.5">
                            <span style={{ backgroundColor: branding.primaryColor }} className="w-3 h-3 rounded-xs inline-block" />
                            <span>Bilat TKA (ผ่าตัด 2 ข้าง)</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-xs bg-sky-400 inline-block" />
                            <span>Unilateral TKA / UKA (ผ่าตัด 1 ข้าง)</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Right Column: Operation, Surgeon, and Ward Breakdowns */}
              <div className="lg:col-span-5 space-y-4">
                {/* Operation Breakdown */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-blue-700" /> สัดส่วนประเภทการผ่าตัด (Operation)
                  </h3>
                  <div className="space-y-2.5">
                    {dashboardStats.opBreakdown.map(([opName, count]) => {
                      const pct = dashboardStats.totalPatients ? Math.round((count / dashboardStats.totalPatients) * 100) : 0;
                      return (
                        <div key={opName}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-semibold text-slate-700">{opName}</span>
                            <span className="font-bold text-slate-900">{count} ราย ({pct}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              style={{ width: `${pct}%`, backgroundColor: branding.primaryColor }}
                              className="h-full rounded-full transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Surgeon & Ward Breakdown Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
                    <h4 className="font-bold text-slate-800 text-xs mb-2.5">จำนวนเคสแยกตามอาจารย์แพทย์</h4>
                    <div className="space-y-2">
                      {dashboardStats.surgeonBreakdown.map(([surg, count]) => (
                        <div key={surg} className="flex items-center justify-between text-xs bg-slate-50 px-2.5 py-1.5 rounded-lg">
                          <span className="font-medium text-slate-700 truncate">{surg}</span>
                          <span className="font-bold text-blue-900">{count} ราย</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
                    <h4 className="font-bold text-slate-800 text-xs mb-2.5">จำนวนเคสแยกตามหอผู้ป่วย (Ward)</h4>
                    <div className="space-y-2">
                      {dashboardStats.wardBreakdown.map(([w, count]) => (
                        <div key={w} className="flex items-center justify-between text-xs bg-slate-50 px-2.5 py-1.5 rounded-lg">
                          <span className="font-medium text-slate-700 truncate">{w}</span>
                          <span className="font-bold text-emerald-800">{count} ราย</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed KPI Patient Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-blue-700" /> ตารางสรุปผลตัวชี้วัดคุณภาพรายบุคคล ({dashboardStats.totalPatients} ราย)
                </h3>
                <span className="text-[11px] text-slate-400">คลิกที่แถวเพื่อเปิดแฟ้มประวัติผู้ป่วย</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 font-bold">
                      <th className="py-2.5 px-3">HN</th>
                      <th className="py-2.5 px-3">ชื่อ-นามสกุล</th>
                      <th className="py-2.5 px-3">Operation</th>
                      <th className="py-2.5 px-3">วอร์ด</th>
                      <th className="py-2.5 px-3">อาจารย์แพทย์</th>
                      <th className="py-2.5 px-3 text-center">Pain (≤4)</th>
                      <th className="py-2.5 px-3 text-center">Walk (≤2d)</th>
                      <th className="py-2.5 px-3 text-center">งอเข่า Rt/Lt</th>
                      <th className="py-2.5 px-3 text-center">LOS (5-7d)</th>
                      <th className="py-2.5 px-3 text-center">DVT/PE</th>
                      <th className="py-2.5 px-3">หมายเหตุ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dashboardStats.filteredPatients.map(p => {
                      const k = (p.assessments || []).find(a => (a.phase || '').includes('KPI'))?.values || {};
                      return (
                        <tr
                          key={p.hn}
                          onClick={() => { setSelectedPatientHn(p.hn); setActiveTab('patient'); }}
                          className="hover:bg-blue-50/50 cursor-pointer transition"
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{p.hn}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">{p.fullName}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{p.operation}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{p.ward}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{p.surgeon}</td>
                          <td className="py-2.5 px-3 text-center font-bold">{k.kpi_pain ?? '-'}</td>
                          <td className="py-2.5 px-3 text-center">
                            {k.kpi_walk_day !== '' && k.kpi_walk_day !== undefined ? (
                              <span className={`px-2 py-0.5 rounded-full font-bold ${
                                Number(k.kpi_walk_day) <= 2 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                วันที่ {k.kpi_walk_day}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            {k.kpi_flex_rt || '-'} / {k.kpi_flex_lt || '-'}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {k.kpi_los !== '' && k.kpi_los !== undefined ? (
                              <span className={`px-2 py-0.5 rounded-full font-bold ${
                                Number(k.kpi_los) <= 7 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {k.kpi_los} วัน
                              </span>
                            ) : '-'}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {k.kpi_dvt === 'Yes' ? (
                              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">Yes</span>
                            ) : (
                              <span className="text-slate-500">{k.kpi_dvt || '-'}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 max-w-[180px] truncate">{k.kpi_note || '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 4: DYNAMIC PARAMETER BUILDER (ADMIN ONLY)
           ========================================== */}
        {activeTab === 'params' && currentUser.role === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 h-fit">
              <h3 className="font-bold text-slate-800 text-sm mb-4">เพิ่มตัวชี้วัดใหม่เข้าสู่ระบบ PDSC</h3>
              <form onSubmit={handleAddParameter} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ระยะการดูแล (PDSC Stage) *</label>
                  <select
                    value={newParam.phase}
                    onChange={(e) => setNewParam({ ...newParam, phase: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    {PDSC_PHASES.map(ph => (
                      <option key={ph} value={ph}>{ph}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">หมวดผู้รับผิดชอบ (เช่น แพทย์, พยาบาลผู้ป่วยใน, นักกายภาพ)</label>
                  <input
                    type="text"
                    value={newParam.roleGroup}
                    onChange={(e) => setNewParam({ ...newParam, roleGroup: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อตัวชี้วัด *</label>
                  <input
                    type="text"
                    required
                    value={newParam.label}
                    onChange={(e) => setNewParam({ ...newParam, label: e.target.value })}
                    placeholder="เช่น ค่า Hb หลังผ่าตัด"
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
                      placeholder="เช่น g/dL, คะแนน"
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
                      placeholder="Yes, No, -"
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
                      placeholder="เช่น lt:10 หรือ eq:Yes"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความแจ้งเตือน</label>
                    <input
                      type="text"
                      value={newParam.alertMsg}
                      onChange={(e) => setNewParam({ ...newParam, alertMsg: e.target.value })}
                      placeholder="คำแนะนำหน้างาน"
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
              <h3 className="font-bold text-slate-800 text-sm mb-4">รายการตัวชี้วัด PDSC ทั้งหมด ({parameters.length} รายการ)</h3>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto pr-1">
                {parameters.map(p => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800">{p.phase}</span>
                        <span className="text-[10px] text-slate-500">({p.roleGroup})</span>
                      </div>
                      <div className={`font-semibold text-xs mt-1 ${p.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                        {p.label} {p.unit && <span className="font-normal text-slate-500">({p.unit})</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleParameterActive(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 ${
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

        {/* ==========================================
            TAB 5: USER & ROLE MANAGEMENT (ADMIN ONLY)
           ========================================== */}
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
                      placeholder="เช่น วอร์ด ฉก. 5/1"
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

        {/* ==========================================
            TAB 6: INSTITUTIONAL BRANDING & THEME (ADMIN ONLY)
           ========================================== */}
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
                  <p className="text-xs text-slate-500 mt-0.5 mb-2.5">รองรับไฟล์ PNG, JPG, SVG</p>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">คำขวัญ / คำอธิบายโครงการ PDSC</label>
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
              กรุณาตรวจสอบ <strong>HN</strong> และ <strong>ชื่อ-นามสกุล</strong> ให้ตรงกับป้ายข้อมือผู้ป่วยก่อนเข้าสู่หน้าบันทึกข้อมูล
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 mb-5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">รหัสประจำตัวผู้ป่วย (HN):</span>
                <span className="font-mono font-bold text-base text-slate-900">{pendingPatient.hn}</span>
              </div>
              {pendingPatient.an && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">เลขที่ผู้ป่วยใน (AN):</span>
                  <span className="font-mono font-bold text-slate-700">{pendingPatient.an}</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">ชื่อ-นามสกุล:</span>
                <span className="font-bold text-base text-slate-900">{pendingPatient.fullName}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-slate-200">
                <span className="text-slate-500">หัตถการ / วอร์ด:</span>
                <span className="font-semibold text-blue-800">{pendingPatient.operation} • {pendingPatient.ward || '-'}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">อาจารย์แพทย์ผู้ผ่าตัด:</span>
                <span className="font-semibold text-slate-800">{pendingPatient.surgeon || '-'}</span>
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

      {/* MODAL 2: REGISTER NEW PDSC PATIENT (MATCHING EXCEL OPD/WARD COLUMNS) */}
      {showNewPatientModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">ลงทะเบียนผู้ป่วยใหม่ (ข้อมูลคนไข้ OPD / Ward)</h3>
              <button onClick={() => setShowNewPatientModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewPatient} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">เลขที่ AN</label>
                  <input
                    type="text"
                    value={newPatientData.an}
                    onChange={(e) => setNewPatientData({ ...newPatientData, an: e.target.value })}
                    placeholder="เช่น 690015391"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono"
                  />
                </div>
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

              <div className="grid grid-cols-3 gap-2.5">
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">หอผู้ป่วย (Ward)</label>
                  <input
                    type="text"
                    value={newPatientData.ward}
                    onChange={(e) => setNewPatientData({ ...newPatientData, ward: e.target.value })}
                    placeholder="เช่น ฉก. 5/1, มก. 14"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Operation</label>
                  <select
                    value={newPatientData.operation}
                    onChange={(e) => setNewPatientData({ ...newPatientData, operation: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="Bilat TKA">Bilat TKA</option>
                    <option value="Rt TKA">Rt TKA</option>
                    <option value="Lt TKA">Lt TKA</option>
                    <option value="Rt UKA">Rt UKA</option>
                    <option value="Lt UKA">Lt UKA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Robotic</label>
                  <select
                    value={newPatientData.robotic}
                    onChange={(e) => setNewPatientData({ ...newPatientData, robotic: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">อาจารย์แพทย์</label>
                  <input
                    type="text"
                    value={newPatientData.surgeon}
                    onChange={(e) => setNewPatientData({ ...newPatientData, surgeon: e.target.value })}
                    placeholder="เช่น อ.วิโรจน์"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ Admit</label>
                  <input
                    type="date"
                    value={newPatientData.admitDate}
                    onChange={(e) => setNewPatientData({ ...newPatientData, admitDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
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
