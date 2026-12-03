// ข้อมูลโครงสร้าง PDSC Care Pathway และข้อมูลผู้ป่วยจริง 19 รายจากไฟล์ แบบติดตาม PDSC.xlsx

export const PDSC_PHASES = [
  "วันก่อนผ่าตัด (OPD)",
  "วันแอดมิท (Admit)",
  "วันผ่าตัด (Day 0)",
  "วันหลังผ่าตัด Day 1",
  "วันหลังผ่าตัด Day 2-4",
  "วันจำหน่าย (Day DC)",
  "สรุปตัวชี้วัดคุณภาพ (KPI)",
  "ติดตามผลระยะยาว (Result 1/3/5 ปี)"
];

export const PDSC_PARAMETERS = [
  {
    "id": "opd_md_disease",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "แพทย์ (OPD)",
    "label": "อธิบายโรค + แนวทางรักษา",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": true,
    "order": 1,
    "isActive": true
  },
  {
    "id": "opd_md_implant",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "แพทย์ (OPD)",
    "label": "อธิบายอุปกรณ์ + ส่วนเกิน",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": true,
    "order": 2,
    "isActive": true
  },
  {
    "id": "opd_md_lab",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "แพทย์ (OPD)",
    "label": "ส่ง Lab + consult สหวิชาชีพ",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": true,
    "order": 3,
    "isActive": true
  },
  {
    "id": "opd_pt_leaflet",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "นักกายภาพ",
    "label": "Pre-op + แผ่นพับ",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 4,
    "isActive": true
  },
  {
    "id": "opd_rn_edu_qr",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "พยาบาลผู้ป่วยนอก",
    "label": "ให้ความรู้ก่อนผ่าตัด + scan QR code",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 5,
    "isActive": true
  },
  {
    "id": "opd_rn_payment",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "พยาบาลผู้ป่วยนอก",
    "label": "ชำระส่วนเกิน",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 6,
    "isActive": true
  },
  {
    "id": "opd_rn_check",
    "phase": "วันก่อนผ่าตัด (OPD)",
    "roleGroup": "พยาบาลผู้ป่วยนอก",
    "label": "เช็ค consult + Lab + EKG",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 7,
    "isActive": true
  },
  {
    "id": "adm_rn_sticker",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ส่งสติ๊กเกอร์เข้ากลุ่ม",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 8,
    "isActive": true
  },
  {
    "id": "adm_rn_ssc",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "เตรียมของตาม SSC",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 9,
    "isActive": true
  },
  {
    "id": "adm_rn_holistic",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "แนะนำก่อน-หลังผ่าตัดแบบองค์รวม",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 10,
    "isActive": true
  },
  {
    "id": "adm_rn_pt",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "Consult PT",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 11,
    "isActive": true
  },
  {
    "id": "adm_md_prep",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "แพทย์ (Ward)",
    "label": "จอง ICU, เลือด, เสี่ยง DVT/PE/Vascular",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 12,
    "isActive": true
  },
  {
    "id": "adm_rx_medrec",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "เภสัชกร",
    "label": "Med reconciliation",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 13,
    "isActive": true
  },
  {
    "id": "adm_rx_holddrug",
    "phase": "วันแอดมิท (Admit)",
    "roleGroup": "เภสัชกร",
    "label": "งดยาละลายลิ่มเลือด, ยาเบาหวาน",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 14,
    "isActive": true
  },
  {
    "id": "d0_or_ssc",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "พยาบาลห้องผ่าตัด",
    "label": "ตรวจสอบตามใบ SSC",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 15,
    "isActive": true
  },
  {
    "id": "d0_rn_postop",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "Post-op care ระงับความรู้สึก, bleeding, drain",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 16,
    "isActive": true
  },
  {
    "id": "d0_rn_vs_pain",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "V/S, Pain Mx, Pulse",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 17,
    "isActive": true
  },
  {
    "id": "d0_rn_ipcd_adl",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "IPCD, Ankle pumping, ดูแล ADLs",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 18,
    "isActive": true
  },
  {
    "id": "d0_md_bleed_pain",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "แพทย์",
    "label": "ประเมิน Bleeding, Drain, Pain",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 19,
    "isActive": true
  },
  {
    "id": "d0_md_elyte_dvt",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "แพทย์",
    "label": "ประเมิน Electrolyte, DVT/PE, O2, Pulse",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 20,
    "isActive": true
  },
  {
    "id": "d0_note",
    "phase": "วันผ่าตัด (Day 0)",
    "roleGroup": "บันทึกเพิ่มเติม",
    "label": "หมายเหตุ Day 0 (เช่น ย้ายวอร์ด)",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 21,
    "isActive": true
  },
  {
    "id": "d1_rn_bleed_elyte",
    "phase": "วันหลังผ่าตัด Day 1",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ประเมิน bleeding, anemia, E'lyte",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 22,
    "isActive": true
  },
  {
    "id": "d1_rn_nutrition",
    "phase": "วันหลังผ่าตัด Day 1",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ดูแลอาหารเสริม",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 23,
    "isActive": true
  },
  {
    "id": "d1_rn_dangling",
    "phase": "วันหลังผ่าตัด Day 1",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ADLs, ankle pumping, พานั่งห้อยขาข้างเตียง",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 24,
    "isActive": true
  },
  {
    "id": "d1_md_bleed_pain",
    "phase": "วันหลังผ่าตัด Day 1",
    "roleGroup": "แพทย์",
    "label": "ประเมิน bleeding, drain, ปวด",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 25,
    "isActive": true
  },
  {
    "id": "d1_md_flexion90",
    "phase": "วันหลังผ่าตัด Day 1",
    "roleGroup": "แพทย์",
    "label": "งอเข่า > 90°",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "alertRule": "eq:No",
    "alertMsg": "Day 1 งอเข่ายังไม่ถึง 90° ควรเน้นกายภาพบำบัด",
    "required": false,
    "order": 26,
    "isActive": true
  },
  {
    "id": "d24_rn_constipation",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "Mx ท้องผูก",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 27,
    "isActive": true
  },
  {
    "id": "d24_rn_stairs",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ADLs, ambulation ขึ้นลงบันได",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 28,
    "isActive": true
  },
  {
    "id": "d24_rn_walk_date",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "เดินวันที่ (วว/ดด/พศ)",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 29,
    "isActive": true
  },
  {
    "id": "d24_md_wound_pain",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "แพทย์",
    "label": "ประเมิน bleeding, ปวด, แผล",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 30,
    "isActive": true
  },
  {
    "id": "d24_md_bowel",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "แพทย์",
    "label": "ประเมินการขับถ่าย",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 31,
    "isActive": true
  },
  {
    "id": "d24_pt_walk",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "นักกายภาพ",
    "label": "พาเดินฝึก Ambulation",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 32,
    "isActive": true
  },
  {
    "id": "d24_pt_postop_date",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "นักกายภาพ",
    "label": "Post-op วันที่ (PT)",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 33,
    "isActive": true
  },
  {
    "id": "d24_note",
    "phase": "วันหลังผ่าตัด Day 2-4",
    "roleGroup": "บันทึกเพิ่มเติม",
    "label": "หมายเหตุ Day 2-4",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 34,
    "isActive": true
  },
  {
    "id": "dc_rn_homevisit",
    "phase": "วันจำหน่าย (Day DC)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ส่งเยี่ยมบ้าน",
    "type": "select",
    "options": [
      "No",
      "Yes",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 35,
    "isActive": true
  },
  {
    "id": "dc_rn_refer_issue",
    "phase": "วันจำหน่าย (Day DC)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ระบุปัญหาส่งต่อ",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 36,
    "isActive": true
  },
  {
    "id": "dc_rn_dmethod",
    "phase": "วันจำหน่าย (Day DC)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "D/C ตามหลัก DMETHOD, ปั๊ม PAJAC ในใบนัด",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 37,
    "isActive": true
  },
  {
    "id": "dc_rn_signer",
    "phase": "วันจำหน่าย (Day DC)",
    "roleGroup": "พยาบาลผู้ป่วยใน",
    "label": "ลงชื่อพยาบาลผู้จำหน่าย",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 38,
    "isActive": true
  },
  {
    "id": "dc_md_goal_ssi",
    "phase": "วันจำหน่าย (Day DC)",
    "roleGroup": "แพทย์",
    "label": "งอ – เหยียดตาม Goal, ไม่มี SSI",
    "type": "select",
    "options": [
      "Yes",
      "No",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 39,
    "isActive": true
  },
  {
    "id": "kpi_postpone",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal = 0)",
    "label": "งด/เลื่อนผ่าตัด",
    "type": "select",
    "options": [
      "No",
      "Yes"
    ],
    "unit": "",
    "alertRule": "eq:Yes",
    "alertMsg": "พบเคสงด/เลื่อนผ่าตัด (เกินเกณฑ์ Goal = 0)",
    "required": true,
    "order": 40,
    "isActive": true
  },
  {
    "id": "kpi_pain",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal ≤ 4)",
    "label": "Pain Score ก่อนกลับบ้าน",
    "type": "number",
    "unit": "คะแนน (0-10)",
    "alertRule": "gt:4",
    "alertMsg": "Pain Score > 4 (เกินเกณฑ์ Goal ≤ 4)",
    "required": true,
    "order": 41,
    "isActive": true
  },
  {
    "id": "kpi_walk_day",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal ≤ 2 วัน)",
    "label": "Walk Day (เริ่มเดินหลังผ่าตัดวันที่)",
    "type": "number",
    "unit": "วัน",
    "alertRule": "gt:2",
    "alertMsg": "เริ่มเดินช้ากว่า 2 วันหลังผ่าตัด (เกินเกณฑ์ Goal = in 2 day)",
    "required": false,
    "order": 42,
    "isActive": true
  },
  {
    "id": "kpi_flex_rt",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI ROM (Goal ≥ 90°)",
    "label": "งอเข่า Rt ก่อนกลับบ้าน",
    "type": "select",
    "options": [
      "110-135",
      "90-110",
      "90",
      "<90",
      "-"
    ],
    "unit": "องศา (°)",
    "alertRule": "eq:<90",
    "alertMsg": "งอเข่าขวา < 90° (ต่ำกว่า Goal)",
    "required": false,
    "order": 43,
    "isActive": true
  },
  {
    "id": "kpi_flex_lt",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI ROM (Goal ≥ 90°)",
    "label": "งอเข่า Lt ก่อนกลับบ้าน",
    "type": "select",
    "options": [
      "110-135",
      "90-110",
      "90",
      "<90",
      "-"
    ],
    "unit": "องศา (°)",
    "alertRule": "eq:<90",
    "alertMsg": "งอเข่าซ้าย < 90° (ต่ำกว่า Goal)",
    "required": false,
    "order": 44,
    "isActive": true
  },
  {
    "id": "kpi_ext_rt",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI ROM (Goal = สุด)",
    "label": "เหยียดเข่า Rt ก่อนกลับบ้าน",
    "type": "select",
    "options": [
      "สุด",
      "ไม่สุด",
      "-"
    ],
    "unit": "",
    "alertRule": "eq:ไม่สุด",
    "alertMsg": "เหยียดเข่าขวาไม่สุด (ต่ำกว่า Goal)",
    "required": false,
    "order": 45,
    "isActive": true
  },
  {
    "id": "kpi_ext_lt",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI ROM (Goal = สุด)",
    "label": "เหยียดเข่า Lt ก่อนกลับบ้าน",
    "type": "select",
    "options": [
      "สุด",
      "ไม่สุด",
      "-"
    ],
    "unit": "",
    "alertRule": "eq:ไม่สุด",
    "alertMsg": "เหยียดเข่าซ้ายไม่สุด (ต่ำกว่า Goal)",
    "required": false,
    "order": 46,
    "isActive": true
  },
  {
    "id": "kpi_dvt",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal < 1%)",
    "label": "เกิดภาวะแทรกซ้อน DVT / PE",
    "type": "select",
    "options": [
      "No",
      "Yes"
    ],
    "unit": "",
    "alertRule": "eq:Yes",
    "alertMsg": "พบภาวะแทรกซ้อน DVT/PE! กรุณาทบทวน RCA",
    "required": true,
    "order": 47,
    "isActive": true
  },
  {
    "id": "kpi_los",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal = 5-7 วัน)",
    "label": "Length of Stay (วันนอนโรงพยาบาล)",
    "type": "number",
    "unit": "วัน",
    "alertRule": "gt:7",
    "alertMsg": "วันนอนเกิน 7 วัน (เกินเกณฑ์ Goal = 5-7 วัน)",
    "required": false,
    "order": 48,
    "isActive": true
  },
  {
    "id": "kpi_satisfaction",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal > 80%)",
    "label": "ความพึงพอใจผู้ป่วย (%)",
    "type": "number",
    "unit": "%",
    "alertRule": "lt:80",
    "alertMsg": "ความพึงพอใจต่ำกว่า 80%",
    "required": false,
    "order": 49,
    "isActive": true
  },
  {
    "id": "kpi_edu_source",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "KPI (Goal OPD 100%)",
    "label": "แหล่งที่ได้รับข้อมูลก่อนผ่าตัด",
    "type": "select",
    "options": [
      "OPD",
      "IPD",
      "-"
    ],
    "unit": "",
    "alertRule": "eq:IPD",
    "alertMsg": "ผู้ป่วยได้รับข้อมูลที่ IPD (เป้าหมายคือให้ข้อมูลครบตั้งแต่ OPD 100%)",
    "required": false,
    "order": 50,
    "isActive": true
  },
  {
    "id": "kpi_note",
    "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
    "roleGroup": "หมายเหตุ KPI",
    "label": "หมายเหตุ / ปัจจัยที่ทำให้เกินเกณฑ์",
    "type": "text",
    "unit": "",
    "required": false,
    "order": 51,
    "isActive": true
  },
  {
    "id": "res_period",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "ระยะติดตาม",
    "label": "รอบการติดตามระยะยาว",
    "type": "select",
    "options": [
      "Result 1 ปี",
      "Result 3 ปี",
      "Result 5 ปี"
    ],
    "unit": "",
    "required": true,
    "order": 52,
    "isActive": true
  },
  {
    "id": "res_flex_rt",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "การเคลื่อนไหวข้อเข่า",
    "label": "งอเข่า Rt (Follow-up)",
    "type": "select",
    "options": [
      "110-135",
      "90-110",
      "90",
      "<90",
      "-"
    ],
    "unit": "องศา (°)",
    "required": false,
    "order": 53,
    "isActive": true
  },
  {
    "id": "res_flex_lt",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "การเคลื่อนไหวข้อเข่า",
    "label": "งอเข่า Lt (Follow-up)",
    "type": "select",
    "options": [
      "110-135",
      "90-110",
      "90",
      "<90",
      "-"
    ],
    "unit": "องศา (°)",
    "required": false,
    "order": 54,
    "isActive": true
  },
  {
    "id": "res_ext_rt",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "การเคลื่อนไหวข้อเข่า",
    "label": "เหยียดเข่า Rt (Follow-up)",
    "type": "select",
    "options": [
      "สุด",
      "ไม่สุด",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 55,
    "isActive": true
  },
  {
    "id": "res_ext_lt",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "การเคลื่อนไหวข้อเข่า",
    "label": "เหยียดเข่า Lt (Follow-up)",
    "type": "select",
    "options": [
      "สุด",
      "ไม่สุด",
      "-"
    ],
    "unit": "",
    "required": false,
    "order": 56,
    "isActive": true
  },
  {
    "id": "res_ssi",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "ภาวะแทรกซ้อน (Goal < 1%)",
    "label": "การติดเชื้อแผลผ่าตัด (SSI)",
    "type": "select",
    "options": [
      "No",
      "Yes"
    ],
    "unit": "",
    "alertRule": "eq:Yes",
    "alertMsg": "พบการติดเชื้อแผลผ่าตัด (SSI)!",
    "required": false,
    "order": 57,
    "isActive": true
  },
  {
    "id": "res_koos",
    "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
    "roleGroup": "คะแนนประเมิน",
    "label": "คะแนน KOOS Score",
    "type": "number",
    "unit": "คะแนน (0-100)",
    "required": false,
    "order": 58,
    "isActive": true
  }
];

export const EXCEL_SEED_PATIENTS = {
  "640036689": {
    "hn": "640036689",
    "an": "690012449",
    "fullName": "จรินทร์ นุดนา",
    "gender": "หญิง",
    "dob": "2499-06-11",
    "age": 70,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-10-01",
    "admitDateBE": "2569-10-01",
    "surgeryDate": "2026-10-03",
    "surgeryDateBE": "2569-10-03",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.อุกฤษฏ์",
    "assessments": [
      {
        "id": "640036689_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-10-01 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "640036689_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-10-01 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "640036689_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-10-03 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "Yes",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "640036689_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-10-03 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "640036689_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "640036689_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-10-03 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "640036689_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-10-03 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 1.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 5,
          "kpi_satisfaction": 90.0,
          "kpi_edu_source": "OPD",
          "kpi_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "640036689_res1y_0",
        "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "OPD Follow-up (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "res_period": "Result 1 ปี",
          "res_flex_rt": "110-135",
          "res_flex_lt": "110-135",
          "res_ext_rt": "สุด",
          "res_ext_lt": "สุด",
          "res_ssi": "No",
          "res_koos": ""
        },
        "auditLogs": []
      },
      {
        "id": "640036689_res3y_0",
        "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "OPD Follow-up (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "res_period": "Result 3 ปี",
          "res_flex_rt": "110-135",
          "res_flex_lt": "110-135",
          "res_ext_rt": "สุด",
          "res_ext_lt": "สุด",
          "res_ssi": "No",
          "res_koos": ""
        },
        "auditLogs": []
      },
      {
        "id": "640036689_res5y_0",
        "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "OPD Follow-up (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "res_period": "Result 5 ปี",
          "res_flex_rt": "110-135",
          "res_flex_lt": "110-135",
          "res_ext_rt": "สุด",
          "res_ext_lt": "สุด",
          "res_ssi": "No",
          "res_koos": ""
        },
        "auditLogs": []
      }
    ]
  },
  "620009028": {
    "hn": "620009028",
    "an": "690012434",
    "fullName": "อรพินท์ อ่วมเพ็ง",
    "gender": "หญิง",
    "dob": "2493-04-27",
    "age": 76,
    "ward": "มก. 9",
    "admitDate": "2026-10-01",
    "admitDateBE": "2569-10-01",
    "surgeryDate": "2026-10-03",
    "surgeryDateBE": "2569-10-03",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.อุกฤษฏ์",
    "assessments": [
      {
        "id": "620009028_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-10-01 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "620009028_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-10-01 14:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "620009028_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-10-03 16:00",
        "recordedBy": "OR & มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "Yes",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "620009028_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-10-03 09:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "620009028_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "ทีมสหสาขา มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "620009028_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-10-03 13:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "620009028_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-10-03 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 4,
          "kpi_satisfaction": 85.0,
          "kpi_edu_source": "OPD",
          "kpi_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "620009028_res1y_1",
        "phase": "ติดตามผลระยะยาว (Result 1/3/5 ปี)",
        "createdAt": "2569-10-03 10:00",
        "recordedBy": "OPD Follow-up (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "res_period": "Result 1 ปี",
          "res_flex_rt": "110-135",
          "res_flex_lt": "110-135",
          "res_ext_rt": "สุด",
          "res_ext_lt": "สุด",
          "res_ssi": "No",
          "res_koos": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531136532": {
    "hn": "531136532",
    "an": "690013763",
    "fullName": "วิชัย เชี่ยวชาญพัฒนากร",
    "gender": "ชาย",
    "dob": "2492-09-01",
    "age": 77,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-10-29",
    "admitDateBE": "2569-10-29",
    "surgeryDate": "2026-10-30",
    "surgeryDateBE": "2569-10-30",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "531136532_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-10-29 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531136532_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-10-29 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531136532_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-10-30 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531136532_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-10-30 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531136532_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-10-30 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-10-01",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531136532_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-10-30 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531136532_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-10-30 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 8,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": "ผู้ป่วยไม่ยอมกลับ+ไม่มีญาติมารับกลับ"
        },
        "auditLogs": []
      }
    ]
  },
  "610036516": {
    "hn": "610036516",
    "an": "690013578",
    "fullName": "จิตต์ตรา ยศธนายน",
    "gender": "หญิง",
    "dob": "2502-04-16",
    "age": 67,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-10-26",
    "admitDateBE": "2569-10-26",
    "surgeryDate": "2026-10-27",
    "surgeryDateBE": "2569-10-27",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วศิน",
    "assessments": [
      {
        "id": "610036516_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-10-26 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "610036516_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-10-26 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "610036516_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-10-27 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "610036516_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-10-27 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "610036516_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-10-27 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-10-02",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "610036516_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-10-27 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "610036516_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-10-27 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": "",
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 8,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "690020308": {
    "hn": "690020308",
    "an": "690014084",
    "fullName": "สังเวียน เจียมตัว",
    "gender": "ชาย",
    "dob": "2501-02-21",
    "age": 68,
    "ward": "มก. 9",
    "admitDate": "2026-11-04",
    "admitDateBE": "2569-11-04",
    "surgeryDate": "2026-11-06",
    "surgeryDateBE": "2569-11-06",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "690020308_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-04 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690020308_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-04 14:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "690020308_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-06 16:00",
        "recordedBy": "OR & มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "690020308_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-06 09:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "690020308_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-06 10:00",
        "recordedBy": "ทีมสหสาขา มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2026-11-07",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "690020308_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-06 13:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "ละอองเทียน",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "690020308_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-06 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "90",
          "kpi_flex_lt": "90",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": "",
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": "แผลเข่าขวาซึม"
        },
        "auditLogs": []
      }
    ]
  },
  "531050929": {
    "hn": "531050929",
    "an": "690014121",
    "fullName": "อัมพร ยุทธพันธ์",
    "gender": "หญิง",
    "dob": "2481-01-01",
    "age": 88,
    "ward": "มก. 9",
    "admitDate": "2026-11-05",
    "admitDateBE": "2569-11-05",
    "surgeryDate": "2026-11-06",
    "surgeryDateBE": "2569-11-06",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "531050929_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-05 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-05 14:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-06 16:00",
        "recordedBy": "OR & มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "Yes",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": "ย้ายไป มก.13หลังผ่า"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-06 09:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-06 10:00",
        "recordedBy": "ทีมสหสาขา มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2026-11-08",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": "ย้ายไป มก.13หลังผ่า"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-06 13:00",
        "recordedBy": "หอผู้ป่วย มก. 9 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531050929_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-06 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 3,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 7,
          "kpi_satisfaction": 90.0,
          "kpi_edu_source": "IPD",
          "kpi_note": "ย้ายไป มก.13หลังผ่า"
        },
        "auditLogs": []
      }
    ]
  },
  "531580739": {
    "hn": "531580739",
    "an": "690014120",
    "fullName": "ปัทมา แสงศรี",
    "gender": "หญิง",
    "dob": "2497-10-08",
    "age": 72,
    "ward": "มก. 14",
    "admitDate": "2026-11-05",
    "admitDateBE": "2569-11-05",
    "surgeryDate": "2026-11-06",
    "surgeryDateBE": "2569-11-06",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "531580739_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-05 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "No",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531580739_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-05 14:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531580739_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-06 16:00",
        "recordedBy": "OR & มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531580739_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-06 09:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531580739_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-06 10:00",
        "recordedBy": "ทีมสหสาขา มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-08",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531580739_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-06 13:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "-",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531580739_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-06 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 4,
          "kpi_satisfaction": 90.0,
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "590007830": {
    "hn": "590007830",
    "an": "690014132",
    "fullName": "ฉฐพร เกียรติโอภาส",
    "gender": "หญิง",
    "dob": "2508-11-29",
    "age": 60,
    "ward": "มก. 14",
    "admitDate": "2026-11-05",
    "admitDateBE": "2569-11-05",
    "surgeryDate": "2026-11-06",
    "surgeryDateBE": "2569-11-06",
    "operation": "Rt UKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "590007830_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-05 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "590007830_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-05 14:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590007830_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-06 16:00",
        "recordedBy": "OR & มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "590007830_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-06 09:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590007830_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-06 10:00",
        "recordedBy": "ทีมสหสาขา มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-08",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "590007830_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-06 13:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "-",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590007830_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-06 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 3,
          "kpi_satisfaction": 95.0,
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "590023706": {
    "hn": "590023706",
    "an": "690013950",
    "fullName": "สัมศรี พงษ์ทอง",
    "gender": "หญิง",
    "dob": "2496-10-17",
    "age": 73,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-02",
    "admitDateBE": "2569-11-02",
    "surgeryDate": "2026-11-03",
    "surgeryDateBE": "2569-11-03",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วศิน",
    "assessments": [
      {
        "id": "590023706_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-02 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "590023706_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-02 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "Yes",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590023706_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-03 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "590023706_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-03 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590023706_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-03 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-05",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "590023706_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-03 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "590023706_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-03 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 7,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531562833": {
    "hn": "531562833",
    "an": "690014040",
    "fullName": "อำนาจ รุจิวรรณ",
    "gender": "ชาย",
    "dob": "2498-01-01",
    "age": 71,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-03",
    "admitDateBE": "2569-11-03",
    "surgeryDate": "2026-11-04",
    "surgeryDateBE": "2569-11-04",
    "operation": "Rt TKA",
    "robotic": "No",
    "surgeon": "อ.วิทวัส",
    "assessments": [
      {
        "id": "531562833_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-03 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531562833_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-03 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531562833_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-04 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531562833_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-04 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531562833_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-04 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-07",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531562833_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-04 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531562833_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-04 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 0.0,
          "kpi_walk_day": 3,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "Yes",
          "kpi_los": 8,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": "DVT"
        },
        "auditLogs": []
      }
    ]
  },
  "531412199": {
    "hn": "531412199",
    "an": "690014438",
    "fullName": "สิรีภัทร์ นันทสิทธิ์อังกูร",
    "gender": "หญิง",
    "dob": "2507-02-18",
    "age": 62,
    "ward": "มก. 13",
    "admitDate": "2026-11-12",
    "admitDateBE": "2569-11-12",
    "surgeryDate": "2026-11-13",
    "surgeryDateBE": "2569-11-13",
    "operation": "Lt TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "531412199_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-12 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531412199_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-12 14:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531412199_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-13 16:00",
        "recordedBy": "OR & มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531412199_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-13 09:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531412199_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-13 10:00",
        "recordedBy": "ทีมสหสาขา มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-15",
          "d24_md_wound_pain": "-",
          "d24_md_bowel": "-",
          "d24_pt_walk": "-",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531412199_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-13 13:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "-",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531412199_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-13 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 1.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "90-110",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 5,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531039087": {
    "hn": "531039087",
    "an": "690014030",
    "fullName": "มนตรี รอดภัย",
    "gender": "ชาย",
    "dob": "2486-01-01",
    "age": 83,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-03",
    "admitDateBE": "2569-11-03",
    "surgeryDate": "2026-11-04",
    "surgeryDateBE": "2569-11-04",
    "operation": "Rt TKA",
    "robotic": "No",
    "surgeon": "อ.วิทวัส",
    "assessments": [
      {
        "id": "531039087_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-03 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "Yes",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531039087_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-03 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531039087_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-04 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531039087_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-04 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531039087_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-04 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-07",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531039087_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-04 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531039087_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-04 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 0.0,
          "kpi_walk_day": 3,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "Yes",
          "kpi_los": 9,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": "DVT"
        },
        "auditLogs": []
      }
    ]
  },
  "531231973": {
    "hn": "531231973",
    "an": "690014290",
    "fullName": "ประเทือง นฤหาด",
    "gender": "หญิง",
    "dob": "2496-01-01",
    "age": 73,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-09",
    "admitDateBE": "2569-11-09",
    "surgeryDate": "2026-11-14",
    "surgeryDateBE": "2569-11-14",
    "operation": "Rt TKA",
    "robotic": "No",
    "surgeon": "อ.วศิน",
    "assessments": [
      {
        "id": "531231973_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-09 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531231973_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-09 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531231973_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-14 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531231973_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-14 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531231973_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-14 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-12",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531231973_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-14 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531231973_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-14 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 0.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 5,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "540009309": {
    "hn": "540009309",
    "an": "690014440",
    "fullName": "น.ส.วันดี เซ็นติมา",
    "gender": "หญิง",
    "dob": "2489-07-01",
    "age": 80,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-12",
    "admitDateBE": "2569-11-12",
    "surgeryDate": "2026-11-13",
    "surgeryDateBE": "2569-11-13",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "540009309_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-12 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "540009309_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-12 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "-",
          "adm_rx_holddrug": "-"
        },
        "auditLogs": []
      },
      {
        "id": "540009309_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-13 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "540009309_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-13 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "540009309_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-13 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-15",
          "d24_md_wound_pain": "-",
          "d24_md_bowel": "-",
          "d24_pt_walk": "-",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "540009309_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-13 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "-",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "540009309_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-13 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 6,
          "kpi_satisfaction": "",
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "690018803": {
    "hn": "690018803",
    "an": "690014592",
    "fullName": "นายวิสิษฐ์ อิ่มเอิบ",
    "gender": "ชาย",
    "dob": "2486-09-15",
    "age": 83,
    "ward": "ฉก. 5/1",
    "admitDate": "2026-11-16",
    "admitDateBE": "2569-11-16",
    "surgeryDate": "2026-11-17",
    "surgeryDateBE": "2569-11-17",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วศิน",
    "assessments": [
      {
        "id": "690018803_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-16 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690018803_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-16 14:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "-",
          "adm_rn_ssc": "-",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "-",
          "adm_rx_holddrug": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690018803_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-17 16:00",
        "recordedBy": "OR & ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "690018803_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-17 09:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "-",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690018803_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-17 10:00",
        "recordedBy": "ทีมสหสาขา ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-18",
          "d24_md_wound_pain": "-",
          "d24_md_bowel": "-",
          "d24_pt_walk": "-",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "690018803_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-17 13:00",
        "recordedBy": "หอผู้ป่วย ฉก. 5/1 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "Yes",
          "dc_rn_refer_issue": "มีสับสน เสี่ยงfall",
          "dc_rn_dmethod": "-",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690018803_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-17 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 2,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "110-135",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": "",
          "kpi_satisfaction": "",
          "kpi_edu_source": "",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531527285": {
    "hn": "531527285",
    "an": "690014942",
    "fullName": "นางนุชนาฎ ทูลมาลา",
    "gender": "หญิง",
    "dob": "2509-05-17",
    "age": 60,
    "ward": "มก. 14",
    "admitDate": "2026-11-23",
    "admitDateBE": "2569-11-23",
    "surgeryDate": "2026-11-24",
    "surgeryDateBE": "2569-11-24",
    "operation": "Lt UKA",
    "robotic": "No",
    "surgeon": "อ.วศิน",
    "assessments": [
      {
        "id": "531527285_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-23 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531527285_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-23 14:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531527285_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-24 16:00",
        "recordedBy": "OR & มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "Yes",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531527285_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-24 09:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531527285_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-24 10:00",
        "recordedBy": "ทีมสหสาขา มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-25",
          "d24_md_wound_pain": "-",
          "d24_md_bowel": "-",
          "d24_pt_walk": "-",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531527285_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-24 13:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "-",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "สมสิริ",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531527285_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-24 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": 2.0,
          "kpi_walk_day": 1,
          "kpi_flex_rt": "110-135",
          "kpi_flex_lt": "90-110",
          "kpi_ext_rt": "สุด",
          "kpi_ext_lt": "สุด",
          "kpi_dvt": "No",
          "kpi_los": 4,
          "kpi_satisfaction": 95.0,
          "kpi_edu_source": "IPD",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531085642": {
    "hn": "531085642",
    "an": "690015091",
    "fullName": "นายวิิโรจน์ สุทธิธนกูล",
    "gender": "ชาย",
    "dob": "2498-06-29",
    "age": 71,
    "ward": "มก. 14",
    "admitDate": "2026-11-26",
    "admitDateBE": "2569-11-26",
    "surgeryDate": "2026-11-27",
    "surgeryDateBE": "2569-11-27",
    "operation": "Rt UKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "531085642_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-26 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531085642_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-26 14:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "Yes",
          "adm_rn_ssc": "Yes",
          "adm_rn_holistic": "Yes",
          "adm_rn_pt": "Yes",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "531085642_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-27 16:00",
        "recordedBy": "OR & มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "-",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "-",
          "d0_md_elyte_dvt": "-",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531085642_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-27 09:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "Yes",
          "d1_md_bleed_pain": "-",
          "d1_md_flexion90": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531085642_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-27 10:00",
        "recordedBy": "ทีมสหสาขา มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "No",
          "d24_rn_stairs": "Yes",
          "d24_rn_walk_date": "2569-11-29",
          "d24_md_wound_pain": "-",
          "d24_md_bowel": "-",
          "d24_pt_walk": "-",
          "d24_pt_postop_date": "",
          "d24_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "531085642_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-27 13:00",
        "recordedBy": "หอผู้ป่วย มก. 14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "-",
          "dc_rn_dmethod": "Yes",
          "dc_rn_signer": "สมสิิริ",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531085642_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-27 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": "",
          "kpi_walk_day": "",
          "kpi_flex_rt": "",
          "kpi_flex_lt": "",
          "kpi_ext_rt": "",
          "kpi_ext_lt": "",
          "kpi_dvt": "No",
          "kpi_los": "",
          "kpi_satisfaction": "",
          "kpi_edu_source": "",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "690020336": {
    "hn": "690020336",
    "an": "690015106",
    "fullName": "ร.ต.ต.สมพร เมฆฆประสาท",
    "gender": "ชาย",
    "dob": "2495-06-12",
    "age": 74,
    "ward": "มก. 13",
    "admitDate": "2026-11-26",
    "admitDateBE": "2569-11-26",
    "surgeryDate": "2026-11-27",
    "surgeryDateBE": "2569-11-27",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "อ.วิโรจน์",
    "assessments": [
      {
        "id": "690020336_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-11-26 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "Yes",
          "opd_rn_edu_qr": "Yes",
          "opd_rn_payment": "No",
          "opd_rn_check": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "690020336_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-11-26 14:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "-",
          "adm_rn_ssc": "-",
          "adm_rn_holistic": "-",
          "adm_rn_pt": "-",
          "adm_md_prep": "-",
          "adm_rx_medrec": "Yes",
          "adm_rx_holddrug": "Yes"
        },
        "auditLogs": []
      },
      {
        "id": "690020336_day0",
        "phase": "วันผ่าตัด (Day 0)",
        "createdAt": "2569-11-27 16:00",
        "recordedBy": "OR & มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d0_or_ssc": "Yes",
          "d0_rn_postop": "Yes",
          "d0_rn_vs_pain": "Yes",
          "d0_rn_ipcd_adl": "Yes",
          "d0_md_bleed_pain": "Yes",
          "d0_md_elyte_dvt": "Yes",
          "d0_note": ""
        },
        "auditLogs": []
      },
      {
        "id": "690020336_day1",
        "phase": "วันหลังผ่าตัด Day 1",
        "createdAt": "2569-11-27 09:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d1_rn_bleed_elyte": "Yes",
          "d1_rn_nutrition": "Yes",
          "d1_rn_dangling": "No",
          "d1_md_bleed_pain": "Yes",
          "d1_md_flexion90": "No"
        },
        "auditLogs": []
      },
      {
        "id": "690020336_day24",
        "phase": "วันหลังผ่าตัด Day 2-4",
        "createdAt": "2569-11-27 10:00",
        "recordedBy": "ทีมสหสาขา มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "d24_rn_constipation": "Yes",
          "d24_rn_stairs": "No",
          "d24_rn_walk_date": "2569-11-30",
          "d24_md_wound_pain": "Yes",
          "d24_md_bowel": "Yes",
          "d24_pt_walk": "Yes",
          "d24_pt_postop_date": "2569-11-30",
          "d24_note": "ปวดเยอะเดินไม่ค่อยไหว"
        },
        "auditLogs": []
      },
      {
        "id": "690020336_dc",
        "phase": "วันจำหน่าย (Day DC)",
        "createdAt": "2569-11-27 13:00",
        "recordedBy": "หอผู้ป่วย มก. 13 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "dc_rn_homevisit": "No",
          "dc_rn_refer_issue": "",
          "dc_rn_dmethod": "-",
          "dc_rn_signer": "",
          "dc_md_goal_ssi": "-"
        },
        "auditLogs": []
      },
      {
        "id": "690020336_kpi",
        "phase": "สรุปตัวชี้วัดคุณภาพ (KPI)",
        "createdAt": "2569-11-27 15:00",
        "recordedBy": "DSC Coordinator (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "kpi_postpone": "No",
          "kpi_pain": "",
          "kpi_walk_day": "",
          "kpi_flex_rt": "",
          "kpi_flex_lt": "",
          "kpi_ext_rt": "",
          "kpi_ext_lt": "",
          "kpi_dvt": "No",
          "kpi_los": "",
          "kpi_satisfaction": "",
          "kpi_edu_source": "",
          "kpi_note": ""
        },
        "auditLogs": []
      }
    ]
  },
  "531282476": {
    "hn": "531282476",
    "an": "690015391",
    "fullName": "นางประทุม คล้ายกรุด",
    "gender": "หญิง",
    "dob": "2488-07-03",
    "age": 81,
    "ward": "มก. 14",
    "admitDate": "2026-12-03",
    "admitDateBE": "2569-12-03",
    "surgeryDate": "2026-12-04",
    "surgeryDateBE": "2569-12-04",
    "operation": "Bilat TKA",
    "robotic": "No",
    "surgeon": "ไม่ระบุ",
    "assessments": [
      {
        "id": "531282476_preop",
        "phase": "วันก่อนผ่าตัด (OPD)",
        "createdAt": "2569-12-03 09:00",
        "recordedBy": "ทีม OPD ออร์โธปิดิกส์ (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "opd_md_disease": "Yes",
          "opd_md_implant": "Yes",
          "opd_md_lab": "Yes",
          "opd_pt_leaflet": "-",
          "opd_rn_edu_qr": "-",
          "opd_rn_payment": "-",
          "opd_rn_check": "-"
        },
        "auditLogs": []
      },
      {
        "id": "531282476_admit",
        "phase": "วันแอดมิท (Admit)",
        "createdAt": "2569-12-03 14:00",
        "recordedBy": "หอผู้ป่วย มก.14 (Imported)",
        "verifiedBy": "ระบบนำเข้าข้อมูล Excel PDSC",
        "values": {
          "adm_rn_sticker": "-",
          "adm_rn_ssc": "-",
          "adm_rn_holistic": "-",
          "adm_rn_pt": "-",
          "adm_md_prep": "-",
          "adm_rx_medrec": "-",
          "adm_rx_holddrug": "-"
        },
        "auditLogs": []
      }
    ]
  }
};
