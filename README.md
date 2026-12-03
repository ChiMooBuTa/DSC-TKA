# DSC TKA CareTrack (GitHub + Firebase Edition)

ระบบจัดเก็บและติดตามคุณภาพการดูแลผู้ป่วยผ่าตัดเปลี่ยนข้อเข่าเทียม (Total Knee Arthroplasty - Disease Specific Care)

## 1. การติดตั้งและรันบนเครื่อง (Local Setup)
1. ติดตั้งแพ็กเกจ:
   ```bash
   npm install
   ```
2. คัดลอกไฟล์ `.env.example` เป็น `.env.local` และใส่ค่า `firebaseConfig` จาก Firebase Console
3. รันโหมดพัฒนา:
   ```bash
   npm run dev
   ```

## 2. การตั้งค่า Firebase Console
1. เปิด **Authentication** > เลือก **Email/Password** > สร้างบัญชี Admin แรก
2. เปิด **Cloud Firestore** > นำเนื้อหาใน `firestore.rules` ไปวางในแท็บ Rules
3. สร้าง Collection `users` > เพิ่ม Document โดยตั้ง **Document ID = UID ของ Admin** และใส่ฟิลด์:
   - `name`: "ชื่อผู้ดูแลระบบ"
   - `role`: "admin"
   - `active`: true
   - `department`: "ทีม DSC TKA"

## 3. การตั้งค่า Auto-Deploy บน GitHub
ไปที่ Repository > **Settings > Secrets and variables > Actions** และเพิ่ม Secrets:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT` (สร้างได้จากคำสั่ง `firebase init hosting:github`)
