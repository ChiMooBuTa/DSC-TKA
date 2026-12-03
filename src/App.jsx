import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search, QrCode, Barcode, UserCheck, Shield, ShieldAlert, ShieldCheck,
  Plus, Edit3, CheckCircle2, AlertTriangle, Activity, Users,
  Settings, LogOut, Download, RefreshCw, Palette, Building2, Upload,
  Lock, FileText, ChevronRight, X, Eye, EyeOff, Database, Wifi, WifiOff,
  BarChart3, Calendar, Filter, Award, TrendingUp, Stethoscope, ClipboardList,
  Camera, User, Printer, HardDrive, ArrowUp, ArrowDown, Trash2, UserPlus,
  UserMinus, CheckSquare, Circle
} from 'lucide-react';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp
} from 'firebase/firestore';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import * as XLSX from 'xlsx';
import { auth, db, isFirebaseConfigured } from './firebase';
import { PDSC_PHASES, PDSC_PARAMETERS, EXCEL_SEED_PATIENTS } from './seedData';

const DEFAULT_BRANDING = {
  institutionName: 'ศูนย์ดูแลผู้ป่วยผ่าตัดเปลี่ยนข้อเข่าเทียม (PDSC TKA/UKA)',
  departmentName: 'กลุ่มงานออร์โธปิดิกส์ • หอผู้ป่วย ฉก. 5/1, มก. 9, มก. 13, มก. 14',
  tagline: 'ระบบจัดเก็บและติดตามคุณภาพการดูแลผู้ป่วยเฉพาะโรค (Disease Specific Care)',
  primaryColor: '#0f4c81',
  logoUrl: '',
  footerText: 'พัฒนาโดย ทีมสหสาขาวิชาชีพ PDSC TKA/UKA • เพื่อการพัฒนาคุณภาพการดูแลผู้ป่วยอย่างต่อเนื่อง',
  footerContact: 'ติดต่อประสานงาน: ศูนย์ PDSC กลุ่มงานออร์โธปิดิกส์ | ระบบข้อมูลส่วนบุคคลทางการแพทย์ (PDPA Protected)',
  showFooter: true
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

  // Patient Add / Edit Modal State (Matching ข้อมูลคนไข้ OPD / Ward + Photo)
  const [patientModalMode, setPatientModalMode] = useState('create'); // 'create' | 'edit'
  const [originalPatientHn, setOriginalPatientHn] = useState('');
  const [scannerError, setScannerError] = useState('');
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
    surgeon: 'อ.วิโรจน์',
    photoUrl: ''
  });

  // Helper: Compress uploaded/camera photo so it fits cleanly inside Firestore document (< 150 KB)
  const handlePatientPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 320;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        setNewPatientData(prev => ({ ...prev, photoUrl: compressedDataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const openCreatePatientModal = (prefillHn = '') => {
    setPatientModalMode('create');
    setOriginalPatientHn('');
    setNewPatientData({
      hn: prefillHn,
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
      surgeon: 'อ.วิโรจน์',
      photoUrl: ''
    });
    setShowNewPatientModal(true);
  };

  const openEditPatientModal = (e, patientObj) => {
    if (e) e.stopPropagation();
    setPatientModalMode('edit');
    setOriginalPatientHn(patientObj.hn);
    setNewPatientData({
      hn: patientObj.hn || '',
      an: patientObj.an || '',
      fullName: patientObj.fullName || '',
      gender: patientObj.gender || 'หญิง',
      dob: patientObj.dob || '',
      age: patientObj.age || '',
      ward: patientObj.ward || 'ฉก. 5/1',
      admitDate: patientObj.admitDate || new Date().toISOString().split('T')[0],
      surgeryDate: patientObj.surgeryDate || new Date().toISOString().split('T')[0],
      operation: patientObj.operation || 'Bilat TKA',
      robotic: patientObj.robotic || 'No',
      surgeon: patientObj.surgeon || 'อ.วิโรจน์',
      photoUrl: patientObj.photoUrl || ''
    });
    setShowNewPatientModal(true);
  };

  // Dashboard Filters State
  const [dashPeriodType, setDashPeriodType] = useState('monthly'); // monthly | yearly | all
  const [dashSelectedYear, setDashSelectedYear] = useState('ALL');
  const [dashSelectedMonth, setDashSelectedMonth] = useState('ALL');
  const [dashSelectedSurgeon, setDashSelectedSurgeon] = useState('ALL');
  const [dashSelectedWard, setDashSelectedWard] = useState('ALL');

  // Referral / Discharge Print Summary Modal State
  const [showReferralModal, setShowReferralModal] = useState(false);

  // Admin: Parameter Management State (Add, Edit, Filter by Phase, Reorder, Sync Latest)
  const [paramPhaseFilter, setParamPhaseFilter] = useState('ALL');
  const [editingParamId, setEditingParamId] = useState(null);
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

  // Admin: User Management State (Direct Creation via Secondary App + UID Binding + Delete/Toggle)
  const [userCreateMode, setUserCreateMode] = useState('direct'); // 'direct' | 'uid'
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    uid: '', email: '', password: '', name: '', role: 'user', department: ''
  });

  // Admin: Backup & Restore State
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());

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

  // Online Presence Heartbeat (updates lastSeen every 45 seconds so team sees who is online)
  useEffect(() => {
    const tickTimer = setInterval(() => setNowTick(Date.now()), 30000);
    if (!currentUser) return () => clearInterval(tickTimer);

    const updateHeartbeat = async () => {
      if (isFirebaseConfigured) {
        try {
          await setDoc(
            doc(db, 'users', currentUser.uid),
            {
              lastSeen: Date.now(),
              isOnline: true,
              email: currentUser.email || '',
              name: currentUser.name || ''
            },
            { merge: true }
          );
        } catch (e) {}
      } else {
        setUsersList(prev =>
          prev.map(u => (u.uid === currentUser.uid ? { ...u, lastSeen: Date.now(), isOnline: true } : u))
        );
      }
    };

    updateHeartbeat();
    const hbInterval = setInterval(updateHeartbeat, 45000);

    const handleBeforeUnload = () => {
      if (isFirebaseConfigured && currentUser?.uid) {
        updateDoc(doc(db, 'users', currentUser.uid), { isOnline: false, lastSeen: Date.now() }).catch(() => {});
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(tickTimer);
      clearInterval(hbInterval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentUser?.uid]);

  const isUserOnline = (u) => {
    if (!u) return false;
    if (currentUser && u.uid === currentUser.uid) return true;
    if (u.isOnline === false) return false;
    if (!u.lastSeen) return false;
    return nowTick - Number(u.lastSeen) < 2 * 60 * 1000; // active within last 2 minutes
  };

  // 2. Real-time Firestore Listeners
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubBranding = onSnapshot(doc(db, 'settings', 'branding'), (docSnap) => {
      if (docSnap.exists()) {
        const mergedBranding = { ...DEFAULT_BRANDING, ...docSnap.data() };
        setBranding(mergedBranding);
        setBrandingDraft(mergedBranding);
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

  // 5. iOS Safari Compatible Camera QR & Barcode Scanner Effect
  useEffect(() => {
    if (!showQrScanner) {
      setScannerError('');
      return;
    }

    let isMounted = true;
    let html5QrCode = null;

    const startSafariCamera = async () => {
      try {
        setScannerError('');
        // Ensure DOM element exists
        const container = document.getElementById('qr-reader-container');
        if (!container) return;

        html5QrCode = new Html5Qrcode('qr-reader-container', {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.ITF
          ],
          verbose: false
        });

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 150 },
            aspectRatio: 1.333334
          },
          (decodedText) => {
            if (!isMounted) return;
            const cleanHn = decodedText.trim();
            setHnInput(cleanHn);
            setShowQrScanner(false);
            if (html5QrCode && html5QrCode.isScanning) {
              html5QrCode.stop().then(() => html5QrCode.clear()).catch(() => {});
            }
            handleLookupHn(cleanHn);
          },
          () => {}
        );

        // Enforce playsinline attribute on iOS Safari video element to prevent fullscreen freeze
        const videoEl = container.querySelector('video');
        if (videoEl) {
          videoEl.setAttribute('playsinline', 'true');
          videoEl.setAttribute('muted', 'true');
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Camera start error:', err);
        setScannerError(
          'ไม่สามารถเปิดกล้องได้: กรุณากด "อนุญาต (Allow)" การเข้าถึงกล้องใน Safari หรือตรวจสอบว่าเปิดผ่านลิงก์ HTTPS (.web.app)'
        );
      }
    };

    const timer = setTimeout(startSafariCamera, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (html5QrCode) {
        try {
          if (html5QrCode.isScanning) {
            html5QrCode.stop().then(() => html5QrCode.clear()).catch(() => {});
          } else {
            html5QrCode.clear();
          }
        } catch (e) {}
      }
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
    if (isFirebaseConfigured && currentUser?.uid) {
      await updateDoc(doc(db, 'users', currentUser.uid), { isOnline: false, lastSeen: Date.now() }).catch(() => {});
    }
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
      openCreatePatientModal(targetHn);
    }
  };

  const confirmPatientIdentity = () => {
    setSelectedPatientHn(pendingPatient.hn);
    setPendingPatient(null);
    setHnInput('');
    setActiveTab('patient');
    resetAssessmentForm(PDSC_PHASES[0]);
  };

  const handleSavePatientProfile = async (e) => {
    e.preventDefault();
    const hn = newPatientData.hn.trim();
    if (!hn || !newPatientData.fullName.trim()) return;

    const existingAssessments =
      patientModalMode === 'edit' && originalPatientHn && patients[originalPatientHn]
        ? patients[originalPatientHn].assessments || []
        : [];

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
      photoUrl: newPatientData.photoUrl || '',
      updatedBy: currentUser.name,
      ...(patientModalMode === 'create' ? { createdBy: currentUser.name } : {})
    };

    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'patients', hn), patientPayload, { merge: true });
        // If HN was changed during edit, copy subcollection assessments to new HN
        if (patientModalMode === 'edit' && originalPatientHn && originalPatientHn !== hn) {
          for (const assess of existingAssessments) {
            const { id: assessId, ...assessFields } = assess;
            await setDoc(doc(db, 'patients', hn, 'assessments', assessId), assessFields);
          }
        }
        showToast(
          patientModalMode === 'edit'
            ? `แก้ไขข้อมูลพื้นฐานของ HN ${hn} สำเร็จ`
            : `ลงทะเบียนผู้ป่วย HN ${hn} สำเร็จ`
        );
      } catch (err) {
        showToast('บันทึกไม่สำเร็จ: ' + err.message, 'error');
        return;
      }
    } else {
      setPatients(prev => {
        const next = { ...prev };
        if (patientModalMode === 'edit' && originalPatientHn && originalPatientHn !== hn) {
          delete next[originalPatientHn];
        }
        next[hn] = { ...patientPayload, assessments: existingAssessments };
        return next;
      });
      showToast(
        patientModalMode === 'edit'
          ? `แก้ไขข้อมูลพื้นฐานของ HN ${hn} สำเร็จ (Demo)`
          : `ลงทะเบียนผู้ป่วย HN ${hn} สำเร็จ (Demo)`
      );
    }

    setShowNewPatientModal(false);
    if (patientModalMode === 'create') {
      setSelectedPatientHn(hn);
      setActiveTab('patient');
      resetAssessmentForm(PDSC_PHASES[0]);
    } else if (selectedPatientHn === originalPatientHn) {
      setSelectedPatientHn(hn);
    }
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

  // Admin: Parameter Management (Add, Edit, Reorder, Delete, Sync Latest PDSC)
  const handleSaveParameter = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'admin' || !newParam.label.trim()) return;

    const paramObj = {
      phase: newParam.phase,
      roleGroup: newParam.roleGroup.trim() || 'ทีมสหสาขา',
      label: newParam.label.trim(),
      type: newParam.type,
      unit: newParam.unit.trim(),
      options: newParam.type === 'select' ? newParam.optionsText.split(',').map(s => s.trim()).filter(Boolean) : [],
      alertRule: newParam.alertRule.trim(),
      alertMsg: newParam.alertMsg.trim(),
      required: newParam.required
    };

    if (editingParamId) {
      if (isFirebaseConfigured) {
        try {
          await updateDoc(doc(db, 'dsc_parameters', editingParamId), paramObj);
          showToast(`อัปเดตตัวชี้วัด "${paramObj.label}" เรียบร้อย`);
        } catch (err) {
          showToast('แก้ไขตัวชี้วัดไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        setParameters(prev => prev.map(p => (p.id === editingParamId ? { ...p, ...paramObj } : p)));
        showToast(`อัปเดตตัวชี้วัด "${paramObj.label}" เรียบร้อย`);
      }
      setEditingParamId(null);
    } else {
      const id = 'param_' + Date.now();
      const newObj = { ...paramObj, order: parameters.length + 1, isActive: true };
      if (isFirebaseConfigured) {
        try {
          await setDoc(doc(db, 'dsc_parameters', id), newObj);
          showToast(`เพิ่มตัวชี้วัด "${newObj.label}" ลงฐานข้อมูลแล้ว`);
        } catch (err) {
          showToast('เพิ่มตัวชี้วัดไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        setParameters(prev => [...prev, { id, ...newObj }]);
        showToast(`เพิ่มตัวชี้วัด "${newObj.label}" เรียบร้อย`);
      }
    }

    setNewParam({ ...newParam, label: '', unit: '', optionsText: '', alertRule: '', alertMsg: '', required: false });
  };

  const handleEditParameterClick = (param) => {
    setEditingParamId(param.id);
    setNewParam({
      phase: param.phase || PDSC_PHASES[0],
      roleGroup: param.roleGroup || 'ทีมสหสาขา',
      label: param.label || '',
      type: param.type || 'number',
      unit: param.unit || '',
      optionsText: Array.isArray(param.options) ? param.options.join(', ') : '',
      alertRule: param.alertRule || '',
      alertMsg: param.alertMsg || '',
      required: Boolean(param.required)
    });
  };

  const handleMoveParameterOrder = async (index, direction) => {
    if (currentUser.role !== 'admin') return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= parameters.length) return;

    const listCopy = [...parameters];
    const [moved] = listCopy.splice(index, 1);
    listCopy.splice(targetIdx, 0, moved);

    const reordered = listCopy.map((item, i) => ({ ...item, order: i + 1 }));
    setParameters(reordered);

    if (isFirebaseConfigured) {
      try {
        for (const item of reordered) {
          await updateDoc(doc(db, 'dsc_parameters', item.id), { order: item.order });
        }
        showToast('จัดลำดับตัวชี้วัดเรียบร้อย');
      } catch (err) {
        showToast('จัดลำดับไม่สำเร็จ: ' + err.message, 'error');
      }
    }
  };

  const handleDeleteParameter = async (param) => {
    if (currentUser.role !== 'admin') return;
    if (!window.confirm(`ยืนยันการลบตัวชี้วัด "${param.label}" ออกจากระบบ?`)) return;
    if (isFirebaseConfigured) {
      try {
        await deleteDoc(doc(db, 'dsc_parameters', param.id));
        showToast(`ลบตัวชี้วัด "${param.label}" แล้ว`);
      } catch (err) {
        showToast('ลบไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setParameters(prev => prev.filter(p => p.id !== param.id));
      showToast(`ลบตัวชี้วัด "${param.label}" แล้ว`);
    }
  };

  const handleSyncLatestPdscParameters = async () => {
    if (currentUser.role !== 'admin') return;
    if (!window.confirm('อัปเดตรายการตัวชี้วัดมาตรฐาน PDSC ทั้ง 8 ระยะ (58 ตัวชี้วัด) ให้เป็นเวอร์ชันล่าสุดใช่หรือไม่?')) return;
    if (isFirebaseConfigured) {
      try {
        for (const p of PDSC_PARAMETERS) {
          const { id, ...rest } = p;
          await setDoc(doc(db, 'dsc_parameters', id), rest, { merge: true });
        }
        showToast('อัปเดตตัวชี้วัดมาตรฐาน PDSC เป็นเวอร์ชันล่าสุดเรียบร้อย');
      } catch (err) {
        showToast('อัปเดตไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setParameters(PDSC_PARAMETERS);
      showToast('อัปเดตตัวชี้วัดมาตรฐาน PDSC เป็นเวอร์ชันล่าสุดเรียบร้อย (Demo)');
    }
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

  // Admin: User Management (Direct Creation + UID Binding + Toggle Active + Delete)
  const handleSaveUserRole = async (e) => {
    e.preventDefault();
    if (currentUser.role !== 'admin' || !newUserForm.name.trim()) return;

    setIsCreatingUser(true);
    try {
      let targetUid = newUserForm.uid.trim();

      if (userCreateMode === 'direct') {
        if (!newUserForm.email.trim() || !newUserForm.password || newUserForm.password.length < 6) {
          showToast('กรุณากรอกอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร', 'error');
          setIsCreatingUser(false);
          return;
        }

        if (isFirebaseConfigured) {
          // Initialize temporary secondary Firebase App so Admin session stays signed in!
          const secondaryConfig = {
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID
          };
          const tempAppName = 'SecondaryUserCreator_' + Date.now();
          const secondaryApp = initializeApp(secondaryConfig, tempAppName);
          const secondaryAuth = getAuth(secondaryApp);
          try {
            const cred = await createUserWithEmailAndPassword(
              secondaryAuth,
              newUserForm.email.trim(),
              newUserForm.password
            );
            targetUid = cred.user.uid;
            await signOut(secondaryAuth);
          } finally {
            await deleteApp(secondaryApp).catch(() => {});
          }
        } else {
          targetUid = 'demo_' + Date.now();
        }
      } else {
        if (!targetUid) {
          showToast('กรุณากรอก Firebase UID', 'error');
          setIsCreatingUser(false);
          return;
        }
      }

      const userPayload = {
        email: newUserForm.email.trim(),
        name: newUserForm.name.trim(),
        role: newUserForm.role,
        department: newUserForm.department.trim(),
        active: true,
        isOnline: false
      };

      if (isFirebaseConfigured) {
        await setDoc(doc(db, 'users', targetUid), userPayload, { merge: true });
        showToast(`เพิ่มบัญชีผู้ใช้ "${userPayload.name}" สำเร็จ พร้อมใช้งานทันที!`);
      } else {
        setUsersList(prev => {
          const exists = prev.some(u => u.uid === targetUid);
          if (exists) return prev.map(u => (u.uid === targetUid ? { uid: targetUid, ...userPayload } : u));
          return [...prev, { uid: targetUid, ...userPayload }];
        });
        showToast(`เพิ่มบัญชีผู้ใช้ "${userPayload.name}" สำเร็จ (Demo)`);
      }
      setNewUserForm({ uid: '', email: '', password: '', name: '', role: 'user', department: '' });
    } catch (err) {
      console.error('Create user error:', err);
      showToast('ไม่สามารถสร้างบัญชีผู้ใช้ได้: ' + (err.message || err.code), 'error');
    } finally {
      setIsCreatingUser(false);
    }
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

  const handleToggleUserActive = async (targetUser) => {
    if (currentUser.role !== 'admin') return;
    if (targetUser.uid === currentUser.uid) {
      showToast('ไม่สามารถระงับสิทธิ์บัญชีของตัวเองได้', 'error');
      return;
    }
    const nextActive = targetUser.active === false ? true : false;
    if (isFirebaseConfigured) {
      await updateDoc(doc(db, 'users', targetUser.uid), { active: nextActive });
    } else {
      setUsersList(prev => prev.map(u => (u.uid === targetUser.uid ? { ...u, active: nextActive } : u)));
    }
    showToast(nextActive ? `เปิดใช้งานบัญชี ${targetUser.name} แล้ว` : `ระงับสิทธิ์บัญชี ${targetUser.name} แล้ว`);
  };

  const handleDeleteUser = async (targetUser) => {
    if (currentUser.role !== 'admin') return;
    if (targetUser.uid === currentUser.uid) {
      showToast('ไม่สามารถลบบัญชีของตัวเองได้', 'error');
      return;
    }
    if (!window.confirm(`ยืนยันการลบผู้ใช้งาน "${targetUser.name}" (${targetUser.email}) ออกจากระบบ?`)) return;
    if (isFirebaseConfigured) {
      try {
        await deleteDoc(doc(db, 'users', targetUser.uid));
        showToast(`ลบผู้ใช้งาน ${targetUser.name} ออกจากระบบแล้ว`);
      } catch (err) {
        showToast('ลบไม่สำเร็จ: ' + err.message, 'error');
      }
    } else {
      setUsersList(prev => prev.filter(u => u.uid !== targetUser.uid));
      showToast(`ลบผู้ใช้งาน ${targetUser.name} แล้ว`);
    }
  };

  // ==========================================
  // FULL SYSTEM BACKUP & RESTORE (EXCEL .XLSX, CSV, JSON)
  // ==========================================
  const handleFullBackup = async (format) => {
    if (currentUser.role !== 'admin') return;
    setIsBackingUp(true);
    try {
      const dateTag = new Date().toISOString().slice(0, 10);
      const patientList = Object.values(patients);

      if (format === 'json') {
        const backupBundle = {
          exportedAt: new Date().toISOString(),
          version: '2.0',
          branding,
          parameters,
          patients,
          users: usersList
        };
        const blob = new Blob([JSON.stringify(backupBundle, null, 2)], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `PDSC_Full_Backup_${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('สำรองข้อมูลทั้งระบบเป็นไฟล์ JSON เรียบร้อย');
      } else if (format === 'csv') {
        const headers = [
          'HN', 'AN', 'FullName', 'Gender', 'Age', 'Ward', 'AdmitDate', 'SurgeryDate',
          'Operation', 'Robotic', 'Surgeon', 'Phase', 'CreatedAt', 'RecordedBy', 'VerifiedBy', 'ValuesJSON'
        ];
        const rows = [];
        patientList.forEach(p => {
          const assessList = p.assessments || [];
          if (assessList.length === 0) {
            rows.push([
              `"${p.hn}"`, `"${p.an || ''}"`, `"${p.fullName}"`, `"${p.gender || ''}"`, `"${p.age || ''}"`,
              `"${p.ward || ''}"`, `"${p.admitDate || ''}"`, `"${p.surgeryDate || ''}"`,
              `"${p.operation || ''}"`, `"${p.robotic || 'No'}"`, `"${p.surgeon || ''}"`,
              '""', '""', '""', '""', '"{}"'
            ]);
          } else {
            assessList.forEach(a => {
              rows.push([
                `"${p.hn}"`, `"${p.an || ''}"`, `"${p.fullName}"`, `"${p.gender || ''}"`, `"${p.age || ''}"`,
                `"${p.ward || ''}"`, `"${p.admitDate || ''}"`, `"${p.surgeryDate || ''}"`,
                `"${p.operation || ''}"`, `"${p.robotic || 'No'}"`, `"${p.surgeon || ''}"`,
                `"${a.phase || ''}"`, `"${a.createdAt || ''}"`, `"${a.recordedBy || ''}"`,
                `"${a.verifiedBy || ''}"`, `"${JSON.stringify(a.values || {}).replace(/"/g, '""')}"`
              ]);
            });
          }
        });
        const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `PDSC_Backup_${dateTag}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('สำรองข้อมูลผู้ป่วยเป็นไฟล์ CSV เรียบร้อย');
      } else if (format === 'xlsx') {
        const wb = XLSX.utils.book_new();

        // Sheet 1: Patients Master
        const ptRows = patientList.map((p, idx) => ({
          'ลำดับ': idx + 1,
          'HN': p.hn,
          'AN': p.an || '',
          'ชื่อ-นามสกุล': p.fullName,
          'เพศ': p.gender || '',
          'อายุ': p.age || '',
          'วอร์ด': p.ward || '',
          'วันที่ Admit': p.admitDate || '',
          'วันที่ผ่าตัด': p.surgeryDate || '',
          'Operation': p.operation || '',
          'Robotic': p.robotic || 'No',
          'อาจารย์แพทย์': p.surgeon || ''
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ptRows), 'Patients_Master');

        // Sheet 2: Assessments & KPI Records
        const assessRows = [];
        patientList.forEach(p => {
          (p.assessments || []).forEach(a => {
            const flatRow = {
              'HN': p.hn,
              'AN': p.an || '',
              'ชื่อ-นามสกุล': p.fullName,
              'ระยะการดูแล (Phase)': a.phase || '',
              'วันที่บันทึก': a.createdAt || '',
              'ผู้บันทึก': a.recordedBy || '',
              'ผู้รับรอง (Verify)': a.verifiedBy || '',
              'RecordID': a.id || ''
            };
            Object.entries(a.values || {}).forEach(([k, v]) => {
              const pMeta = parameters.find(pm => pm.id === k);
              const colLabel = pMeta ? `${pMeta.label} [${k}]` : k;
              flatRow[colLabel] = v;
            });
            assessRows.push(flatRow);
          });
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(assessRows.length ? assessRows : [{ Info: 'No records' }]), 'Assessments_KPI');

        // Sheet 3: Parameters Config
        const paramRows = parameters.map(pm => ({
          id: pm.id,
          phase: pm.phase || '',
          roleGroup: pm.roleGroup || '',
          label: pm.label,
          type: pm.type,
          unit: pm.unit || '',
          options: Array.isArray(pm.options) ? pm.options.join(', ') : '',
          alertRule: pm.alertRule || '',
          alertMsg: pm.alertMsg || '',
          required: pm.required ? 'TRUE' : 'FALSE',
          order: pm.order || 0,
          isActive: pm.isActive ? 'TRUE' : 'FALSE'
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(paramRows), 'Parameters_Config');

        XLSX.writeFile(wb, `PDSC_Backup_${dateTag}.xlsx`);
        showToast('สำรองข้อมูลเป็นไฟล์ Excel (.xlsx) 3 ชีตเรียบร้อย');
      }
    } catch (err) {
      console.error('Backup error:', err);
      showToast('เกิดข้อผิดพลาดในการสำรองข้อมูล: ' + err.message, 'error');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestoreBackup = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || currentUser.role !== 'admin') return;

    if (!window.confirm(`ยืนยันการกู้คืนข้อมูล (Restore) จากไฟล์ "${file.name}"?
ข้อมูลที่ตรงกับรหัส HN เดิมจะถูกอัปเดตทับด้วยข้อมูลจากไฟล์สำรอง`)) {
      return;
    }

    setIsRestoring(true);
    try {
      const ext = file.name.split('.').pop().toLowerCase();

      if (ext === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text);

        if (parsed.branding) {
          if (isFirebaseConfigured) await setDoc(doc(db, 'settings', 'branding'), parsed.branding, { merge: true });
          setBranding(prev => ({ ...prev, ...parsed.branding }));
        }
        if (Array.isArray(parsed.parameters)) {
          if (isFirebaseConfigured) {
            for (const pm of parsed.parameters) {
              const { id, ...rest } = pm;
              if (id) await setDoc(doc(db, 'dsc_parameters', id), rest, { merge: true });
            }
          }
          setParameters(parsed.parameters);
        }
        if (parsed.patients && typeof parsed.patients === 'object') {
          if (isFirebaseConfigured) {
            for (const [hn, pData] of Object.entries(parsed.patients)) {
              const { assessments, ...pFields } = pData;
              await setDoc(doc(db, 'patients', hn), pFields, { merge: true });
              if (Array.isArray(assessments)) {
                for (const a of assessments) {
                  const { id: aId, ...aFields } = a;
                  await setDoc(doc(db, 'patients', hn, 'assessments', aId || `restored_${Date.now()}`), aFields, { merge: true });
                }
              }
            }
          }
          setPatients(prev => ({ ...prev, ...parsed.patients }));
        }
        showToast('กู้คืนข้อมูลทั้งหมดจากไฟล์ JSON สำเร็จ!');
      } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
        const arrayBuffer = await file.arrayBuffer();
        const wb = XLSX.read(arrayBuffer, { type: 'array' });

        if (ext === 'csv') {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
          const restoredMap = { ...patients };
          for (const r of rows) {
            const hn = String(r.HN || '').trim();
            if (!hn) continue;
            if (!restoredMap[hn]) {
              restoredMap[hn] = {
                hn,
                an: String(r.AN || ''),
                fullName: String(r.FullName || ''),
                gender: String(r.Gender || 'หญิง'),
                age: Number(r.Age) || 0,
                ward: String(r.Ward || ''),
                admitDate: String(r.AdmitDate || ''),
                surgeryDate: String(r.SurgeryDate || ''),
                operation: String(r.Operation || 'Bilat TKA'),
                robotic: String(r.Robotic || 'No'),
                surgeon: String(r.Surgeon || ''),
                assessments: []
              };
            }
            if (r.Phase) {
              let vals = {};
              try {
                vals = r.ValuesJSON ? JSON.parse(r.ValuesJSON) : {};
              } catch (e) {}
              const assessObj = {
                id: `${hn}_${r.Phase}_${Date.now()}`,
                phase: String(r.Phase),
                createdAt: String(r.CreatedAt || new Date().toLocaleString('th-TH')),
                recordedBy: String(r.RecordedBy || 'Restored CSV'),
                verifiedBy: r.VerifiedBy || null,
                values: vals,
                auditLogs: []
              };
              restoredMap[hn].assessments = [...(restoredMap[hn].assessments || []), assessObj];
            }
          }
          if (isFirebaseConfigured) {
            for (const [hn, pData] of Object.entries(restoredMap)) {
              const { assessments, ...pFields } = pData;
              await setDoc(doc(db, 'patients', hn), pFields, { merge: true });
              for (const a of assessments || []) {
                const { id: aId, ...aFields } = a;
                await setDoc(doc(db, 'patients', hn, 'assessments', aId), aFields, { merge: true });
              }
            }
          }
          setPatients(restoredMap);
          showToast('กู้คืนข้อมูลจากไฟล์ CSV สำเร็จ!');
        } else {
          // Multi-sheet XLSX restore
          const restoredMap = { ...patients };
          if (wb.Sheets['Patients_Master']) {
            const ptRows = XLSX.utils.sheet_to_json(wb.Sheets['Patients_Master']);
            for (const r of ptRows) {
              const hn = String(r['HN'] || '').trim();
              if (!hn) continue;
              restoredMap[hn] = {
                ...(restoredMap[hn] || {}),
                hn,
                an: String(r['AN'] || ''),
                fullName: String(r['ชื่อ-นามสกุล'] || ''),
                gender: String(r['เพศ'] || 'หญิง'),
                age: Number(r['อายุ']) || 0,
                ward: String(r['วอร์ด'] || ''),
                admitDate: String(r['วันที่ Admit'] || ''),
                surgeryDate: String(r['วันที่ผ่าตัด'] || ''),
                operation: String(r['Operation'] || 'Bilat TKA'),
                robotic: String(r['Robotic'] || 'No'),
                surgeon: String(r['อาจารย์แพทย์'] || ''),
                assessments: restoredMap[hn]?.assessments || []
              };
            }
          }
          if (wb.Sheets['Assessments_KPI']) {
            const aRows = XLSX.utils.sheet_to_json(wb.Sheets['Assessments_KPI']);
            for (const r of aRows) {
              const hn = String(r['HN'] || '').trim();
              const phase = String(r['ระยะการดูแล (Phase)'] || '').trim();
              if (!hn || !phase) continue;
              const vals = {};
              Object.entries(r).forEach(([colKey, val]) => {
                const match = colKey.match(/\[([^\]]+)\]$/);
                if (match && val !== '' && val !== undefined) {
                  vals[match[1]] = val;
                }
              });
              const recId = String(r['RecordID'] || `${hn}_${Date.now()}`);
              const assessObj = {
                id: recId,
                phase,
                createdAt: String(r['วันที่บันทึก'] || ''),
                recordedBy: String(r['ผู้บันทึก'] || 'Restored Excel'),
                verifiedBy: r['ผู้รับรอง (Verify)'] || null,
                values: vals,
                auditLogs: []
              };
              if (!restoredMap[hn]) restoredMap[hn] = { hn, fullName: String(r['ชื่อ-นามสกุล'] || hn), assessments: [] };
              const filteredPrev = (restoredMap[hn].assessments || []).filter(x => x.id !== recId);
              restoredMap[hn].assessments = [...filteredPrev, assessObj];
            }
          }
          if (wb.Sheets['Parameters_Config']) {
            const pmRows = XLSX.utils.sheet_to_json(wb.Sheets['Parameters_Config']);
            const newParamsList = pmRows
              .filter(r => r.id && r.label)
              .map(r => ({
                id: String(r.id),
                phase: String(r.phase || PDSC_PHASES[0]),
                roleGroup: String(r.roleGroup || 'ทีมสหสาขา'),
                label: String(r.label),
                type: String(r.type || 'text'),
                unit: String(r.unit || ''),
                options: r.options ? String(r.options).split(',').map(s => s.trim()).filter(Boolean) : [],
                alertRule: String(r.alertRule || ''),
                alertMsg: String(r.alertMsg || ''),
                required: String(r.required).toUpperCase() === 'TRUE',
                order: Number(r.order) || 1,
                isActive: String(r.isActive).toUpperCase() !== 'FALSE'
              }));
            if (newParamsList.length > 0) {
              if (isFirebaseConfigured) {
                for (const pm of newParamsList) {
                  const { id, ...rest } = pm;
                  await setDoc(doc(db, 'dsc_parameters', id), rest, { merge: true });
                }
              }
              setParameters(newParamsList);
            }
          }

          if (isFirebaseConfigured) {
            for (const [hn, pData] of Object.entries(restoredMap)) {
              const { assessments, ...pFields } = pData;
              await setDoc(doc(db, 'patients', hn), pFields, { merge: true });
              for (const a of assessments || []) {
                const { id: aId, ...aFields } = a;
                await setDoc(doc(db, 'patients', hn, 'assessments', aId), aFields, { merge: true });
              }
            }
          }
          setPatients(restoredMap);
          showToast('กู้คืนข้อมูลจากไฟล์ Excel (.xlsx) สำเร็จ!');
        }
      } else {
        showToast('รองรับเฉพาะไฟล์ .xlsx, .csv หรือ .json เท่านั้น', 'error');
      }
    } catch (err) {
      console.error('Restore error:', err);
      showToast('กู้คืนข้อมูลไม่สำเร็จ: ' + err.message, 'error');
    } finally {
      setIsRestoring(false);
    }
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

        {/* Dynamic Footer on Login Page */}
        {branding.showFooter !== false && (
          <footer className="mt-6 text-center max-w-md mx-auto px-4 space-y-1">
            <p className="text-xs font-semibold text-slate-600">
              {branding.footerText || branding.institutionName}
            </p>
            {branding.footerContact && (
              <p className="text-[11px] text-slate-400">{branding.footerContact}</p>
            )}
          </footer>
        )}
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

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Online Staff Counter Pill */}
            <button
              type="button"
              onClick={() => currentUser.role === 'admin' && setActiveTab('users')}
              className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-300/30 px-2.5 py-1.5 rounded-xl text-xs text-emerald-100 hover:bg-emerald-500/30 transition"
              title="จำนวนบุคลากรที่ออนไลน์อยู่ในขณะนี้"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold">
                {usersList.filter(u => isUserOnline(u)).length} ออนไลน์
              </span>
            </button>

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
                  <div className="text-xs text-center mb-2 text-slate-300">
                    ส่องกล้องหลังไปที่ QR Code หรือ Barcode บนป้ายข้อมือคนไข้ (รองรับ iPhone Safari)
                  </div>
                  {scannerError ? (
                    <div className="p-3 bg-red-900/60 border border-red-400 rounded-lg text-xs text-red-100 text-center">
                      {scannerError}
                    </div>
                  ) : (
                    <div id="qr-reader-container" className="w-full max-w-sm mx-auto overflow-hidden rounded-lg bg-black" />
                  )}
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
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800">
                  รายชื่อผู้ป่วยในระบบติดตาม PDSC ({Object.keys(patients).length} ราย)
                </h3>
                <button
                  onClick={() => openCreatePatientModal('')}
                  style={{ backgroundColor: branding.primaryColor }}
                  className="px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:opacity-95 flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" /> เพิ่มผู้ป่วยใหม่
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-1">
                {Object.values(patients).map(p => (
                  <div
                    key={p.hn}
                    onClick={() => setPendingPatient(p)}
                    className="py-3 px-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between gap-3 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Patient Photo Avatar */}
                      <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {p.photoUrl ? (
                          <img src={p.photoUrl} alt={p.fullName} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">HN {p.hn}</span>
                          {p.an && <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">AN {p.an}</span>}
                          <span className="font-semibold text-sm text-slate-800 truncate">{p.fullName}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">{p.operation}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 truncate">
                          วอร์ด: <strong className="text-slate-700">{p.ward || '-'}</strong> • แพทย์: <strong className="text-slate-700">{p.surgeon || '-'}</strong> • อายุ {p.age} ปี • Admit: {p.admitDateBE || p.admitDate}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => openEditPatientModal(e, p)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold flex items-center gap-1 transition"
                        title="แก้ไขข้อมูลพื้นฐาน / รูปคนไข้"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">แก้ไข</span>
                      </button>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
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
            {/* Sticky Patient Identity Banner (Matching ข้อมูลคนไข้ OPD & Ward + Photo) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                  {selectedPatient.photoUrl ? (
                    <img src={selectedPatient.photoUrl} alt={selectedPatient.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-7 h-7 text-slate-400" />
                  )}
                </div>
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
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowReferralModal(true)}
                  style={{ backgroundColor: branding.primaryColor }}
                  className="px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:opacity-95 flex items-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" /> พิมพ์ใบสรุปส่งต่อ
                </button>
                <button
                  onClick={(e) => openEditPatientModal(e, selectedPatient)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> แก้ไขข้อมูลพื้นฐาน
                </button>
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
            TAB 4: DYNAMIC PARAMETER BUILDER (ADMIN ONLY - UPDATED)
           ========================================== */}
        {activeTab === 'params' && currentUser.role === 'admin' && (
          <div className="space-y-5">
            {/* Top Sync & Summary Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">จัดการโครงสร้างตัวชี้วัด PDSC Care Pathway (58 ตัวชี้วัดมาตรฐาน)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  เพิ่ม แก้ไข จัดลำดับ หรือเปิด/ปิดการใช้งานตัวชี้วัดแยกตามระยะการดูแลทั้ง 8 ระยะแบบ Real-time
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncLatestPdscParameters}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold flex items-center gap-1.5 shrink-0 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> ซิงค์ตัวชี้วัดมาตรฐาน PDSC ล่าสุด
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form: Add or Edit Parameter */}
              <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 h-fit">
                <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 text-sm">
                    {editingParamId ? 'แก้ไขตัวชี้วัด PDSC' : 'เพิ่มตัวชี้วัดใหม่เข้าสู่ระบบ'}
                  </h3>
                  {editingParamId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingParamId(null);
                        setNewParam({ ...newParam, label: '', unit: '', optionsText: '', alertRule: '', alertMsg: '', required: false });
                      }}
                      className="text-xs text-red-600 hover:underline font-semibold"
                    >
                      ยกเลิกการแก้ไข
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveParameter} className="space-y-3">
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">หมวดผู้รับผิดชอบ *</label>
                    <input
                      type="text"
                      required
                      value={newParam.roleGroup}
                      onChange={(e) => setNewParam({ ...newParam, roleGroup: e.target.value })}
                      placeholder="เช่น แพทย์, พยาบาลผู้ป่วยใน, นักกายภาพ, เภสัชกร"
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
                      placeholder="เช่น ค่า Hb หลังผ่าตัด / มุมงอเข่า"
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
                        placeholder="เช่น g/dL, คะแนน, วัน"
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
                        placeholder="เช่น gt:4, lt:90, eq:Yes"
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

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={newParam.required}
                      onChange={(e) => setNewParam({ ...newParam, required: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span>บังคับกรอกข้อมูลนี้ (Required Field)</span>
                  </label>

                  <button
                    type="submit"
                    style={{ backgroundColor: branding.primaryColor }}
                    className="w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-sm hover:opacity-95"
                  >
                    {editingParamId ? 'บันทึกการแก้ไขตัวชี้วัด' : '+ เพิ่มตัวชี้วัดเข้าสู่ฟอร์มทันที'}
                  </button>
                </form>
              </div>

              {/* Right List: Filterable, Reorderable, Editable Parameters */}
              <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 text-sm">
                    รายการตัวชี้วัด ({parameters.filter(p => paramPhaseFilter === 'ALL' || p.phase === paramPhaseFilter).length} รายการ)
                  </h3>
                  <select
                    value={paramPhaseFilter}
                    onChange={(e) => setParamPhaseFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold bg-slate-50"
                  >
                    <option value="ALL">แสดงทุกระยะ (All 8 Stages)</option>
                    {PDSC_PHASES.map(ph => (
                      <option key={ph} value={ph}>{ph}</option>
                    ))}
                  </select>
                </div>

                <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto pr-1">
                  {parameters.map((p, globalIdx) => {
                    if (paramPhaseFilter !== 'ALL' && p.phase !== paramPhaseFilter) return null;
                    return (
                      <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800">{p.phase}</span>
                            <span className="text-[10px] text-slate-500">({p.roleGroup})</span>
                            {p.required && <span className="text-[10px] font-bold text-red-600">*บังคับ</span>}
                          </div>
                          <div className={`font-semibold text-xs mt-1 ${p.isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                            {p.label} {p.unit && <span className="font-normal text-slate-500">({p.unit})</span>}
                          </div>
                          {p.alertRule && (
                            <div className="text-[10px] text-amber-700 mt-0.5">
                              เกณฑ์แจ้งเตือน: <code>{p.alertRule}</code> ({p.alertMsg})
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveParameterOrder(globalIdx, -1)}
                            disabled={globalIdx === 0}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-30"
                            title="เลื่อนขึ้น"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveParameterOrder(globalIdx, 1)}
                            disabled={globalIdx === parameters.length - 1}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-30"
                            title="เลื่อนลง"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditParameterClick(p)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-700"
                            title="แก้ไขตัวชี้วัด"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleParameterActive(p)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              p.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {p.isActive ? 'เปิด' : 'ซ่อน'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteParameter(p)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                            title="ลบตัวชี้วัด"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 5: USER MANAGEMENT (ONLINE STATUS) & BACKUP / RESTORE (ADMIN ONLY)
           ========================================== */}
        {activeTab === 'users' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            {/* Section A: User Management + Online Status */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 h-fit">
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4 text-blue-700" /> เพิ่มผู้ใช้งานใหม่เข้าระบบ
                  </h3>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setUserCreateMode('direct')}
                      className={`px-2 py-1 rounded-md font-semibold ${userCreateMode === 'direct' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
                    >
                      สร้างบัญชีใหม่เลย
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserCreateMode('uid')}
                      className={`px-2 py-1 rounded-md font-semibold ${userCreateMode === 'uid' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
                    >
                      ผูก UID เดิม
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSaveUserRole} className="space-y-3">
                  {userCreateMode === 'uid' && (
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
                  )}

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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">อีเมลสำหรับเข้าสู่ระบบ *</label>
                    <input
                      type="email"
                      required={userCreateMode === 'direct'}
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                      placeholder="nurse@hospital.go.th"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>

                  {userCreateMode === 'direct' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัวอักษร) *</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newUserForm.password}
                        onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                        placeholder="กำหนดรหัสผ่านให้ผู้ใช้"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                    </div>
                  )}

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
                    disabled={isCreatingUser}
                    style={{ backgroundColor: branding.primaryColor }}
                    className="w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-sm disabled:opacity-50"
                  >
                    {isCreatingUser ? 'กำลังสร้างบัญชี...' : '+ เพิ่มบัญชีผู้ใช้งานเข้าสู่ระบบ'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">รายชื่อบุคลากรและสถานะออนไลน์ ({usersList.length} บัญชี)</h3>
                    <p className="text-[11px] text-slate-500">แสดงสถานะ Online/Offline แบบ Real-time พร้อมจัดการสิทธิ์หรือลบบัญชี</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    ออนไลน์ {usersList.filter(u => isUserOnline(u)).length} คน
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-[450px] overflow-y-auto pr-1">
                  {usersList.map(u => {
                    const online = isUserOnline(u);
                    const isSuspended = u.active === false;
                    return (
                      <div key={u.uid} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="relative mt-1 shrink-0">
                            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                              {(u.name || 'U').slice(0, 2)}
                            </div>
                            <span
                              title={online ? 'กำลังออนไลน์' : 'ออฟไลน์'}
                              className={`w-3 h-3 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5 ${
                                online ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`font-bold text-sm truncate ${isSuspended ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                {u.name}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                online ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {online ? '● Online' : 'Offline'}
                              </span>
                              {isSuspended && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                                  ระงับสิทธิ์
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 truncate">{u.email} • {u.department || '-'}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeExistingUserRole(u, e.target.value)}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold uppercase bg-slate-50"
                          >
                            <option value="user">USER</option>
                            <option value="supervisor">SUPERVISOR</option>
                            <option value="admin">ADMIN</option>
                          </select>

                          {u.uid !== currentUser.uid && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleUserActive(u)}
                                className={`p-1.5 rounded-lg border text-xs ${
                                  isSuspended
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-amber-50 border-amber-200 text-amber-700'
                                }`}
                                title={isSuspended ? 'เปิดใช้งานบัญชี' : 'ระงับสิทธิ์ชั่วคราว'}
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600"
                                title="ลบผู้ใช้งาน"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section B: Full System Backup & Restore (Excel .xlsx, CSV, JSON) */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2.5 mb-2">
                <HardDrive className="w-5 h-5" style={{ color: branding.primaryColor }} />
                <h3 className="text-base font-bold text-slate-900">สำรองข้อมูลและกู้คืนระบบ (Backup & Restore)</h3>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                ดาวน์โหลดข้อมูลผู้ป่วย การประเมิน PDSC ทั้ง 8 ระยะ ตัวชี้วัด KPI และการตั้งค่าทั้งหมดเก็บไว้ หรืออัปโหลดไฟล์กลับเข้าสู่ระบบ
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Backup Column */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    1. สำรองข้อมูลออกเป็นไฟล์ (Export Backup)
                  </div>
                  <p className="text-xs text-slate-600">
                    เลือกรูปแบบไฟล์ที่ต้องการดาวน์โหลดเก็บไว้ในเครื่องคอมพิวเตอร์:
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isBackingUp}
                      onClick={() => handleFullBackup('xlsx')}
                      className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Download className="w-4 h-4" /> Excel (.xlsx) ครบทุกชีต
                    </button>
                    <button
                      type="button"
                      disabled={isBackingUp}
                      onClick={() => handleFullBackup('csv')}
                      className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Download className="w-4 h-4" /> CSV (.csv)
                    </button>
                    <button
                      type="button"
                      disabled={isBackingUp}
                      onClick={() => handleFullBackup('json')}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Download className="w-4 h-4" /> Full System JSON (.json)
                    </button>
                  </div>
                </div>

                {/* Restore Column */}
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                    2. กู้คืนข้อมูลกลับเข้าระบบ (Restore from File)
                  </div>
                  <p className="text-xs text-amber-800">
                    รองรับไฟล์ <strong>.xlsx</strong>, <strong>.csv</strong> และ <strong>.json</strong> ที่สำรองออกจากระบบนี้ (ข้อมูล HN เดิมจะถูกอัปเดตให้เป็นปัจจุบัน)
                  </p>
                  <div className="pt-1">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer shadow-xs transition">
                      {isRestoring ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>{isRestoring ? 'กำลังกู้คืนข้อมูล...' : 'เลือกไฟล์ Backup (.xlsx / .csv / .json) เพื่อ Restore'}</span>
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv,.json"
                        disabled={isRestoring}
                        onChange={handleRestoreBackup}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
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

              {/* Footer Customization Section */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-bold text-slate-800">ตั้งค่าส่วนท้ายเว็บไซต์ (Web App Footer)</label>
                    <p className="text-[11px] text-slate-500">แสดงข้อความเครดิต ผู้พัฒนา หรือช่องทางติดต่อด้านล่างสุดของทุกหน้าจอ</p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={brandingDraft.showFooter !== false}
                      onChange={(e) => setBrandingDraft({ ...brandingDraft, showFooter: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span>แสดง Footer</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความหลักใน Footer (บรรทัดที่ 1)</label>
                  <input
                    type="text"
                    value={brandingDraft.footerText ?? ''}
                    onChange={(e) => setBrandingDraft({ ...brandingDraft, footerText: e.target.value })}
                    placeholder="เช่น พัฒนาโดย ทีมสหสาขาวิชาชีพ PDSC TKA/UKA"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อมูลติดต่อ / หมายเหตุ PDPA (บรรทัดที่ 2)</label>
                  <input
                    type="text"
                    value={brandingDraft.footerContact ?? ''}
                    onChange={(e) => setBrandingDraft({ ...brandingDraft, footerContact: e.target.value })}
                    placeholder="เช่น ติดต่อประสานงาน: กลุ่มงานออร์โธปิดิกส์ โทร. 1234"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                {/* Live Footer Preview */}
                {brandingDraft.showFooter !== false && (
                  <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-center space-y-0.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">ตัวอย่างการแสดงผล Footer</div>
                    <div className="text-xs font-semibold text-slate-700">{brandingDraft.footerText || brandingDraft.institutionName}</div>
                    {brandingDraft.footerContact && (
                      <div className="text-[11px] text-slate-500">{brandingDraft.footerContact}</div>
                    )}
                  </div>
                )}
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

      {/* Global Dynamic Footer */}
      {branding.showFooter !== false && (
        <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
            <div className="text-xs font-semibold text-slate-700">
              {branding.footerText || branding.institutionName}
            </div>
            {branding.footerContact && (
              <div className="text-[11px] text-slate-500">
                {branding.footerContact}
              </div>
            )}
          </div>
        </footer>
      )}

      {/* MODAL 3: PRINTABLE REFERRAL / DISCHARGE SUMMARY SHEET */}
      {showReferralModal && selectedPatient && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl my-8 overflow-hidden border border-slate-200">
            {/* Modal Action Bar (Hidden when printing) */}
            <div className="no-print bg-slate-100 px-6 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-slate-700" />
                <span className="font-bold text-sm text-slate-800">ตัวอย่างใบสรุปข้อมูลการดูแลและส่งต่อผู้ป่วย (PDSC Summary)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{ backgroundColor: branding.primaryColor }}
                  className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-sm hover:opacity-95 flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> สั่งพิมพ์ / บันทึก PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowReferralModal(false)}
                  className="p-2 rounded-xl hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable A4 Sheet Content */}
            <div id="printable-referral-summary" className="p-6 sm:p-8 space-y-5 text-slate-900 bg-white">
              {/* Hospital / Institutional Header */}
              <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4">
                <div className="flex items-center gap-3.5">
                  {branding.logoUrl ? (
                    <img src={branding.logoUrl} alt="Logo" className="w-14 h-14 object-contain" />
                  ) : (
                    <div
                      style={{ backgroundColor: branding.primaryColor }}
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                    >
                      <Activity className="w-7 h-7" />
                    </div>
                  )}
                  <div>
                    <h1 className="text-lg font-extrabold text-slate-900">{branding.institutionName}</h1>
                    <p className="text-xs text-slate-600">{branding.departmentName}</p>
                    <p className="text-xs font-bold text-blue-900 mt-0.5">
                      ใบสรุปข้อมูลทางคลินิกและการส่งต่อผู้ป่วยเฉพาะโรค (PDSC TKA/UKA Summary)
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <div>วันที่พิมพ์: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  <div className="font-mono font-bold text-slate-800 mt-1">HN: {selectedPatient.hn}</div>
                  {selectedPatient.an && <div className="font-mono text-slate-700">AN: {selectedPatient.an}</div>}
                </div>
              </div>

              {/* Patient Demographics Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-300 text-xs">
                <div className="col-span-2">
                  <span className="text-slate-500">ชื่อ-นามสกุลผู้ป่วย:</span>
                  <div className="font-bold text-sm text-slate-900">{selectedPatient.fullName}</div>
                </div>
                <div>
                  <span className="text-slate-500">เพศ / อายุ:</span>
                  <div className="font-bold text-slate-900">{selectedPatient.gender} / {selectedPatient.age} ปี</div>
                </div>
                <div>
                  <span className="text-slate-500">หอผู้ป่วย (Ward):</span>
                  <div className="font-bold text-slate-900">{selectedPatient.ward || '-'}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">หัตถการ (Operation):</span>
                  <div className="font-bold text-blue-900">
                    {selectedPatient.operation} {selectedPatient.robotic === 'Yes' ? '(Robotic-Assisted)' : ''}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">อาจารย์แพทย์ผู้ผ่าตัด:</span>
                  <div className="font-bold text-slate-900">{selectedPatient.surgeon || '-'}</div>
                </div>
                <div>
                  <span className="text-slate-500">วัน Admit / วันผ่าตัด:</span>
                  <div className="font-bold text-slate-900">
                    {selectedPatient.admitDateBE || selectedPatient.admitDate || '-'} / {selectedPatient.surgeryDateBE || selectedPatient.surgeryDate || '-'}
                  </div>
                </div>
              </div>

              {/* Clinical KPI Summary Highlights */}
              {(() => {
                const kpiRec = (selectedPatient.assessments || []).find(a => (a.phase || '').includes('KPI'))?.values || {};
                const dcRec = (selectedPatient.assessments || []).find(a => (a.phase || '').includes('DC'))?.values || {};
                return (
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                      1. สรุปผลลัพธ์ทางคลินิกและตัวชี้วัดก่อนจำหน่าย (Clinical Outcomes & KPIs)
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">Pain Score</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_pain ?? '-'} / 10</div>
                      </div>
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">เริ่มเดินหลังผ่าตัด</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_walk_day ? `วันที่ ${kpiRec.kpi_walk_day}` : '-'}</div>
                      </div>
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">งอเข่า Rt / Lt</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_flex_rt || '-'} / {kpiRec.kpi_flex_lt || '-'}</div>
                      </div>
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">เหยียดเข่า Rt / Lt</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_ext_rt || '-'} / {kpiRec.kpi_ext_lt || '-'}</div>
                      </div>
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">วันนอน (LOS)</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_los ? `${kpiRec.kpi_los} วัน` : '-'}</div>
                      </div>
                      <div className="p-2.5 border border-slate-300 rounded-lg text-center">
                        <div className="text-[10px] text-slate-500">DVT / PE</div>
                        <div className="font-extrabold text-sm mt-0.5">{kpiRec.kpi_dvt || 'No'}</div>
                      </div>
                    </div>

                    <div className="p-3 border border-slate-300 rounded-lg text-xs space-y-1 bg-slate-50/50">
                      <div><strong>การส่งเยี่ยมบ้าน (Home Visit):</strong> {dcRec.dc_rn_homevisit || '-'}</div>
                      <div><strong>ปัญหา / ข้อควรระวังในการส่งต่อ:</strong> {dcRec.dc_rn_refer_issue || kpiRec.kpi_note || 'ไม่มีภาวะแทรกซ้อน'}</div>
                      <div><strong>การวางแผนจำหน่าย (DMETHOD / PAJAC):</strong> {dcRec.dc_rn_dmethod || '-'}</div>
                    </div>
                  </div>
                );
              })()}

              {/* Chronological Care Pathway Table */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1">
                  2. สรุปรายการดูแลตามระยะ Care Pathway ({(selectedPatient.assessments || []).length} รายการ)
                </h3>
                <table className="w-full border-collapse border border-slate-300 text-[11px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 py-1.5 px-2 text-left w-1/4">ระยะการดูแล</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-left">รายละเอียดผลการประเมิน / การพยาบาล</th>
                      <th className="border border-slate-300 py-1.5 px-2 text-left w-1/5">ผู้บันทึก / วันที่</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedPatient.assessments || []).map(rec => {
                      const ph = rec.phase || rec.values?.phase || '-';
                      const summaryItems = parameters
                        .filter(p => p.phase === ph && rec.values?.[p.id] !== undefined && rec.values?.[p.id] !== '')
                        .map(p => `${p.label}: ${rec.values[p.id]}${p.unit ? ' ' + p.unit : ''}`);
                      return (
                        <tr key={rec.id}>
                          <td className="border border-slate-300 py-1.5 px-2 font-bold align-top">{ph}</td>
                          <td className="border border-slate-300 py-1.5 px-2 align-top">
                            {summaryItems.length > 0 ? summaryItems.join(' • ') : JSON.stringify(rec.values || {})}
                          </td>
                          <td className="border border-slate-300 py-1.5 px-2 align-top text-slate-600">
                            <div>{rec.recordedBy}</div>
                            <div>{rec.createdAt}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Signature Section */}
              <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-center">
                <div className="space-y-6">
                  <div>ลงชื่อ ...................................................... ผู้สรุปข้อมูล/ส่งต่อ</div>
                  <div>({currentUser.name})</div>
                </div>
                <div className="space-y-6">
                  <div>ลงชื่อ ...................................................... แพทย์/หัวหน้าทีม</div>
                  <div>(......................................................)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
              {pendingPatient.photoUrl && (
                <div className="flex justify-center pb-2">
                  <img
                    src={pendingPatient.photoUrl}
                    alt={pendingPatient.fullName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md"
                  />
                </div>
              )}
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

      {/* MODAL 2: ADD OR EDIT PDSC PATIENT PROFILE + PHOTO */}
      {showNewPatientModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {patientModalMode === 'edit' ? 'แก้ไขข้อมูลพื้นฐานผู้ป่วย' : 'ลงทะเบียนผู้ป่วยใหม่ (ข้อมูลคนไข้ OPD / Ward)'}
              </h3>
              <button onClick={() => setShowNewPatientModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePatientProfile} className="space-y-3">
              {/* Patient Photo Upload / Camera Capture */}
              <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-300 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                  {newPatientData.photoUrl ? (
                    <img src={newPatientData.photoUrl} alt="Patient" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-800">รูปถ่ายประจำตัวผู้ป่วย (ช่วยยืนยันตัวตนหน้างาน)</div>
                  <p className="text-[11px] text-slate-500 mt-0.5 mb-2">ถ่ายรูปจากกล้องมือถือหรือเลือกรูปจากอัลบั้ม</p>
                  <div className="flex flex-wrap gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold cursor-pointer flex items-center gap-1.5 text-slate-700">
                      <Camera className="w-3.5 h-3.5 text-blue-700" /> ถ่ายรูป / เลือกรูป
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePatientPhotoChange}
                        className="hidden"
                      />
                    </label>
                    {newPatientData.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setNewPatientData({ ...newPatientData, photoUrl: '' })}
                        className="px-2.5 py-1.5 rounded-lg text-xs text-red-600 hover:bg-red-50 font-medium"
                      >
                        ลบรูป
                      </button>
                    )}
                  </div>
                </div>
              </div>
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
                {patientModalMode === 'edit' ? 'บันทึกการแก้ไขข้อมูลผู้ป่วย' : 'บันทึกและเปิดแฟ้มผู้ป่วย'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
