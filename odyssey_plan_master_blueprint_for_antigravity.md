# Odyssey Plan — 5-Year Life Atlas (Detailed Master Blueprint)

เอกสารฉบับสมบูรณ์สำหรับนำโปรเจกต์ **Odyssey Plan — 5-Year Life Atlas** จากไฟล์ต้นแบบ (`odyssey-plan.html`) ไปพัฒนาเป็นเว็บแอปพลิเคชันจริงใน **Antigravity** พร้อมสถาปัตยกรรมการเชื่อม **Gemini AI API** อย่างปลอดภัย

---

## 1. ภาพรวม แนวคิด และกลุ่มเป้าหมาย (Product Vision)

* **ที่มาของแนวคิด:** ดัดแปลงจากกรอบ *Odyssey Plan* ในหนังสือ *Designing Your Life* (Bill Burnett & Dave Evans, Stanford d.school) ที่ให้มองอนาคต 5 ปีเป็น **3 เส้นทางคู่ขนาน** แทนที่จะกดดันให้เลือกเส้นทางเดียวตั้งแต่วันแรก
  * **Plan A (เส้นทางที่ตั้งใจ):** แผนหลักที่ต่อยอดจากสิ่งที่ทำอยู่ เรียนอยู่ หรือตั้งใจไว้เดิม
  * **Plan B (แผนสำรอง):** ทางเลือกที่มีน้ำหนัก หากแผนแรกเปลี่ยนไปหรือมีข้อจำกัดใหม่
  * **Plan C (แผนที่อยากลอง / Wildcard):** เส้นทางทดลองที่ตัดกรอบเรื่องเงิน ตำแหน่ง หรือความคาดหวังออก
* **โฟกัสหลักของผลิตภัณฑ์:** เครื่องมือสำหรับ **วางแผนชีวิต / การเรียน / การงานอย่างจริงจัง** ให้เห็นภาพในช่วง 5 ปีข้างหน้าชัดเจนขึ้น และไม่ปิดโอกาสตัวเอง
* **จุดขายที่แตกต่าง (Unique Value Proposition):**
  1. **Zero Blank-Page Friction:** มี **Prompt Starter Chips** ใต้ช่องคำถามสำคัญ ช่วยให้เริ่มพิมพ์ได้ทันที
  2. **AI-Assisted Reality Check:** ไม่บังคับให้ผู้ใช้กรอก *Gain / Cost / Next Step* เอง แต่ให้ **AI ช่วยคิดและเติมให้** ในหน้าสรุปผล
  3. **Interactive 5-Year Transit Map:** แปลงแผนทั้ง 3 เป็นแผนผังเส้นทาง SVG แบบแอนิเมชันที่คลิกดูรายละเอียดทีละสถานี (`Year 1` / `Year 3` / `Year 5`) ได้
  4. **Critical Mentor Synthesis:** AI ไม่ได้แค่ชม แต่ช่วยดึง *Core Transferable Skills*, ชี้ *Biggest Risk & Pivot Trigger*, และแนะนำ *7-Day Micro-step*
  5. **AI Handoff Studio:** รวม 5 Prompt สำเร็จรูปที่แนบบริบททั้ง 3 แผนให้อัตโนมัติ เพื่อให้ผู้ใช้คัดลอกไปวางแผนเชิงลึกต่อในแชต AI ได้ทันที

---

## 2. Design System (Minimalist Blue / Brown / Black)

* **Typography:**
  * ใช้ **`Plus Jakarta Sans`** คู่กับ **`Anuphan`** และ **`Noto Sans Thai`** เพื่อให้หัวข้อภาษาอังกฤษ ป้ายกำกับ Badge และเนื้อหาภาษาไทยเป็นตระกูล Geometric Sans เดียวกันทั้งหมด
  * โหลดผ่าน Google Fonts: weights `300, 400, 500, 600, 700`
* **Pantone Color Palette & Tokens:**

| Role | Color Name | Hex | การใช้งาน |
| :--- | :--- | :--- | :--- |
| Background | Warm Off-White | `#FAF9F6` | พื้นหลังหลัก + radial wash จาง ๆ |
| Surface | Pure White | `#FFFFFF` | พื้นหลังการ์ด ฟอร์ม และ Modal |
| **Plan A** | **Cerulean Blue** | `#A5BCD6` | สีประจำเส้นทางที่ 1 (`Deep: #5C7B9E`, `Light: #EFF4F9`) |
| **Plan B** | **Potting Soil** | `#4A2E27` | สีประจำเส้นทางที่ 2 (`Light: #F4EFED`) |
| **Plan C / Ink** | **Java Brown** | `#231815` | สีประจำเส้นทางที่ 3 และตัวอักษรหลัก (`Light: #EFECEB`) |
| Accent | Transparent Yellow | `#F5EFC6` | ไฮไลต์ปุ่ม AI, ป้าย Badge และบล็อก Micro-step |
| Muted Text | Warm Taupe | `#746A67` | คำอธิบายรอง Placeholder และหัวข้อย่อย |
| Border | Soft Sand | `#E6E0DB` | เส้นขอบการ์ดและเส้นแบ่งส่วน |

---

## 3. สเปกหน้าจอและฟีเจอร์ทั้งหมด (Functional Specification)

### 3.1 Landing View
* แสดง Editorial Badge (`5-Year Life Atlas`), คำโปรยหลัก, ปุ่ม **`เริ่มร่างแผนชีวิต`** และปุ่ม **`ดูตัวอย่าง`** (โหลด `SAMPLE_PLANS` แล้วพาไปหน้าสรุปทันที)
* พรีวิวการ์ด 3 เส้นทางพร้อมแถบสีด้านบน (Cerulean / Potting Soil / Java Brown)

### 3.2 Editor View (Step-by-step)
* แถบ **Progress Bar** คำนวณเปอร์เซ็นต์จากช่องข้อความหลักที่กรอกแล้วทั้งหมด (7 ช่อง × 3 แผน = 21 ช่อง)
* แท็บสลับ `Plan A` / `Plan B` / `Plan C` ได้อิสระ พร้อม **Auto-save** ลง `localStorage` (`key: odyssey_life_atlas_v2`)
* คำถาม 6 ข้อต่อแผน:
  1. `title` — ตั้งชื่อแผนของคุณ
  2. `summary` — ประโยคสรุป 1 บรรทัด
  3. `routine` — กิจวัตรและบรรยากาศในวันธรรมดา (มี Routine Chips: `ทำงานออฟฟิศ`, `Work from Anywhere`, `ทำงานเดี่ยว`, `ทำงานเป็นทีม`, `มีเวลาออกกำลังกายเย็น`, `เน้นสร้างผลงาน`)
  4. `year1` / `year3` / `year5` — หมุดหมาย 5 ปี (มี Milestone Chips ที่เติมลงช่องที่กำลังโฟกัส: `ย้ายสายงาน`, `เรียนต่อ`, `สร้างแบรนด์ของตัวเอง`, `เก็บเงินก้อน`, `บาลานซ์ชีวิต`)
  5. `questions` — คำถามหรือสมมติฐานที่ต้องพิสูจน์
  6. `love` / `confidence` / `resources` — สไลเดอร์คะแนน 3 มิติ (0–10)
* ปุ่ม **`✨ ให้ Gemini AI ช่วยขยายความ`** ต่อแผน

### 3.3 5-Year Life Atlas (Result View)
* **Toolbar:** สลับโหมดดู (`เปรียบเทียบ 3 เส้นทาง` / `แผนผังเส้นทางชีวิต`), `พิมพ์ / PDF` (แนวนอนผ่าน `@media print`), `คัดลอกสรุป`, `Export JSON`, `Import JSON`, `แก้ไขคำตอบ`, `เริ่มใหม่`
* **AI Synthesis Banner:** ปุ่ม **`วิเคราะห์ภาพรวมทั้ง 3 แผน`** แสดงผล 3 กล่อง:
  * *Core Transferable Skills* (ทักษะที่โอนย้ายข้ามแผนได้)
  * *Biggest Risk & Pivot Trigger* (สมมติฐานที่เสี่ยงที่สุด & สัญญาณเปลี่ยนแผน)
  * *7-Day Micro-step* (ก้าวแรกใน 7 วันสำหรับทดสอบ Plan C)
* **Mode A — Parallel Columns:** การ์ด 3 คอลัมน์ แสดงไทม์ไลน์, คำถามที่ต้องพิสูจน์, บล็อก AI (`Gain` / `Cost` / `Next Step`) และกราฟแท่งคะแนน 3 มิติ
* **Mode B — Interactive 5-Year Transit Map:**
  * SVG แอนิเมชันวาดเส้นทาง 3 สายออกจากสถานี **"ตัวคุณวันนี้"** ผ่าน `Year 1 → Year 3 → Year 5`
  * ปุ่มฟิลเตอร์เน้นทีละสาย (`ทั้งหมด` / `Plan A` / `Plan B` / `Plan C`)
  * คลิกที่สถานีใดก็ได้เพื่ออัปเดต **Detail Inspector** ด้านล่าง
* **AI Handoff Studio:** 5 Prompt สำเร็จรูปที่แนบบริบททั้ง 3 แผนให้อัตโนมัติ:
  1. `Roadmap 90 วัน`
  2. `สัมภาษณ์ตัวเองในอีก 5 ปี`
  3. `โจทย์ทดลอง 30 วันแผนที่ 3`
  4. `จับผิดจุดบอดทั้ง 3 แผน`
  5. `สรุป Narrative สมัครงาน/ทุน`

---

## 4. โครงสร้างข้อมูล (Data Schema)

```json
[
  {
    "title": "ชื่อแผน",
    "summary": "ประโยคสรุป 1 บรรทัด",
    "routine": "กิจวัตรและบรรยากาศในวันธรรมดา",
    "year1": "หมุดหมายปีที่ 1",
    "year3": "หมุดหมายปีที่ 3",
    "year5": "หมุดหมายปีที่ 5",
    "questions": "คำถามหรือสมมติฐานที่ต้องพิสูจน์",
    "gain": "(AI-generated) สิ่งที่ได้",
    "cost": "(AI-generated) สิ่งที่ต้องแลก",
    "nextStep": "(AI-generated) ก้าวแรกใน 7-14 วัน",
    "love": 8,
    "confidence": 7,
    "resources": 8
  }
]
```

---

## 5. โครงสร้างโปรเจกต์ที่แนะนำใน Antigravity (Recommended Architecture)

### ทางเลือก A: เร็วที่สุด (Static + Serverless Functions บน Vercel)
เหมาะสำหรับปล่อยเว็บจริงภายในวันเดียวโดยแทบไม่ต้องรื้อโค้ดเดิม:

```text
odyssey-plan/
├── index.html            # คัดลอกจาก odyssey-plan.html แล้วแก้ให้เรียก /api/*
├── api/
│   ├── expand-plan.js    # POST: ขยายความแผนเดียวด้วย Gemini
│   └── synthesize.js     # POST: วิเคราะห์ทั้ง 3 แผน + คืน Gain/Cost/Next Step
├── package.json
└── vercel.json
```

### ทางเลือก B: ขยายต่อง่ายระยะยาว (Vite + React + Tailwind)
เหมาะถ้าจะเพิ่มระบบล็อกอิน, ฐานข้อมูล, หรือภาษาอังกฤษ/ไทยในอนาคต:

```text
odyssey-plan-app/
├── api/
│   ├── expand-plan.js
│   └── synthesize.js
├── src/
│   ├── components/
│   │   ├── LandingView.jsx
│   │   ├── EditorView.jsx
│   │   ├── CanvasCards.jsx
│   │   ├── TransitMap.jsx
│   │   ├── SynthesisBanner.jsx
│   │   └── HandoffStudio.jsx
│   ├── data/constants.js # PLAN_META, ROUTINE_CHIPS, SAMPLE_PLANS
│   ├── utils/storage.js  # localStorage + JSON export/import
│   └── App.jsx
├── .env.local            # GEMINI_API_KEY=... (ห้าม commit ขึ้น Git)
└── package.json
```

---

## 6. โค้ด Backend Serverless สำหรับเชื่อม Gemini API อย่างปลอดภัย

> **กฎเหล็กด้านความปลอดภัย:** ห้ามวาง `GEMINI_API_KEY` ในไฟล์ฝั่ง Frontend (`index.html` หรือ `src/`) เด็ดขาด ให้เรียกผ่าน `/api/*` บนเซิร์ฟเวอร์เท่านั้น

### 6.1 `api/synthesize.js` (Vercel Serverless Function)

```javascript
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing GEMINI_API_KEY on server' });
  }

  try {
    const { plans } = req.body;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const systemText =
      'คุณเป็น Critical Mentor แนว Odyssey Plan ที่ตรงไปตรงมาแต่อบอุ่น ช่วยดึง Transferable Skills, สมมติฐานที่เสี่ยงที่สุด, ก้าวแรกใน 7 วัน และช่วยคิดสิ่งที่ได้ (gain), สิ่งที่ต้องแลก (cost), ก้าวแรกใน 7-14 วัน (nextStep) ของแต่ละแผนให้กระชับและนำไปใช้ได้จริงเป็นภาษาไทย';

    const promptText = `วิเคราะห์แผนชีวิต 5 ปีทั้ง 3 เส้นทาง:\n${JSON.stringify(plans, null, 2)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              coreTheme: { type: 'STRING' },
              blindSpot: { type: 'STRING' },
              microStep: { type: 'STRING' },
              planInsights: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    gain: { type: 'STRING' },
                    cost: { type: 'STRING' },
                    nextStep: { type: 'STRING' }
                  },
                  required: ['gain', 'cost', 'nextStep']
                }
              }
            },
            required: ['coreTheme', 'blindSpot', 'microStep', 'planInsights']
          }
        }
      })
    });

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return res.status(200).json(JSON.parse(rawText));
  } catch (err) {
    return res.status(500).json({ error: 'Gemini synthesis failed', detail: String(err) });
  }
}
```

### 6.2 `api/expand-plan.js` (ขยายความทีละแผน)

```javascript
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing GEMINI_API_KEY on server' });
  }

  try {
    const { plan, planCode } = req.body;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const promptText = `ช่วยขยายความแผนชีวิต 5 ปีนี้ (${planCode}) ให้เห็นภาพชัดขึ้นเป็นภาษาไทย:\n${JSON.stringify(plan, null, 2)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              summary: { type: 'STRING' },
              routine: { type: 'STRING' },
              year1: { type: 'STRING' },
              year3: { type: 'STRING' },
              year5: { type: 'STRING' },
              questions: { type: 'STRING' }
            },
            required: ['summary', 'routine', 'year1', 'year3', 'year5', 'questions']
          }
        }
      })
    });

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return res.status(200).json(JSON.parse(rawText));
  } catch (err) {
    return res.status(500).json({ error: 'Gemini expand failed', detail: String(err) });
  }
}
```

### 6.3 ฝั่ง Frontend: เปลี่ยนการเรียก API
* ใน `synthesizeWithGemini()` ให้เปลี่ยนจากเรียก `GEMINI_URL` ตรง ๆ เป็น:
  ```javascript
  const res = await fetch('/api/synthesize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plans })
  });
  const data = await res.json();
  ```
* และยังคงฟังก์ชัน `buildFallbackSynthesis()` ไว้เหมือนเดิม เพื่อไม่ให้เว็บพังหากโควตา API เต็มหรือเน็ตหลุด

---

## 7. ลำดับขั้นตอนการทำต่อใน Antigravity (Action Plan)

> **ควรเริ่มจากตรงไหนก่อน?**  
> **เริ่มจาก Phase 1 (ทำให้หน้าเว็บรันได้จริงบน Local/Vercel) → แล้วค่อยทำ Phase 2 (เชื่อม Serverless API กับ Gemini Key)** ตามลำดับนี้ครับ

### Phase 1: ตั้งโปรเจกต์และรันหน้าเว็บ (ทำก่อน)
- [ ] สร้างโฟลเดอร์โปรเจกต์ใน Antigravity และนำ `odyssey-plan.html` มาตั้งชื่อเป็น `index.html`
- [ ] ทดสอบเปิดใช้งานทุก flow: `เริ่มร่างแผนชีวิต`, `ดูตัวอย่าง`, Chips, `แผนผังเส้นทางชีวิต`, `AI Handoff Studio`, `Export/Import JSON`, และ `พิมพ์ / PDF`
- [ ] ตรวจสอบการแสดงผลบนหน้าจอมือถือ (โดยเฉพาะ Transit Map ที่มี `overflow-x-auto`)

### Phase 2: เชื่อม Gemini AI API อย่างปลอดภัย
- [ ] ขอ API Key จาก **Google AI Studio**
- [ ] สร้างไฟล์ `.env.local` (เพิ่มใน `.gitignore` ด้วย) และใส่ `GEMINI_API_KEY=your_key_here`
- [ ] สร้าง `api/expand-plan.js` และ `api/synthesize.js` ตามโค้ดในข้อ 6
- [ ] ปรับ `index.html` ให้เรียก `/api/expand-plan` และ `/api/synthesize` แทนการเรียก Google API โดยตรง
- [ ] เพิ่ม `GEMINI_API_KEY` ในหน้า **Project Settings → Environment Variables** ของ Vercel/Netlify ก่อน Deploy

### Phase 3: ฟีเจอร์ต่อยอด (หลังเปิดใช้จริง)
- [ ] ปุ่ม **ดาวน์โหลดเป็นรูปภาพ (PNG)** ด้วย `html2canvas` สำหรับแชร์ลงมือถือ
- [ ] แชร์แผนผ่าน URL Parameters (`base64` / `lz-string`) โดยไม่ต้องมี Database
- [ ] Rate Limiting เบื้องต้นบน `/api/*` เพื่อป้องกันโควตา API หมดเร็ว

---

## 8. Prompt สำเร็จรูปสำหรับสั่งงานต่อใน Antigravity

คัดลอกข้อความนี้ไปแปะในแชตของ Antigravity พร้อมแนบไฟล์ `odyssey-plan.html` และ `MASTER_PLAN.md` เพื่อเริ่มงานได้ทันที:

> "ฉันมีไฟล์ต้นแบบ `odyssey-plan.html` และเอกสาร `MASTER_PLAN.md` ช่วยจัดโครงสร้างโปรเจกต์แบบ Static + Vercel Serverless Functions โดยย้าย `odyssey-plan.html` เป็น `index.html`, สร้าง `api/expand-plan.js` และ `api/synthesize.js` ที่อ่าน `GEMINI_API_KEY` จาก environment variable, และแก้ฝั่ง frontend ให้เรียกมาที่ `/api/*` พร้อมคง client-side fallback เดิมไว้"