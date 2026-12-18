import { callGeminiJSON, HttpError, readJsonBody, sanitizePlan, sendError } from './_gemini.js';

const PLAN_LABELS = [
  ['Plan A', 'เส้นทางที่ตั้งใจ'],
  ['Plan B', 'แผนสำรอง'],
  ['Plan C', 'แผนที่อยากลอง (Wildcard)']
];

const SYSTEM_TEXT =
  'คุณเป็น Critical Mentor แนว Odyssey Plan ที่ตรงไปตรงมาแต่อบอุ่น ช่วยดึง Transferable Skills, สมมติฐานที่เสี่ยงที่สุด, ก้าวแรกใน 7 วัน และช่วยคิดสิ่งที่ได้ (gain), สิ่งที่ต้องแลก (cost), ก้าวแรกใน 7-14 วัน (nextStep) ของแต่ละแผนให้กระชับและนำไปใช้ได้จริงเป็นภาษาไทย';

const SCHEMA = {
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
};

function buildPrompt(plans) {
  const body = plans
    .map(
      (p, i) => `${PLAN_LABELS[i][0]} (${PLAN_LABELS[i][1]}):
- ชื่อ: ${p.title || '-'}
- สรุป: ${p.summary || '-'}
- กิจวัตร: ${p.routine || '-'}
- ปี1/ปี3/ปี5: ${p.year1 || '-'} / ${p.year3 || '-'} / ${p.year5 || '-'}
- คำถามที่ต้องพิสูจน์: ${p.questions || '-'}
- คะแนน: ชอบ ${p.love}, มั่นใจ ${p.confidence}, พร้อม ${p.resources}`
    )
    .join('\n\n');

  return `วิเคราะห์แผนชีวิต 5 ปีทั้ง 3 เส้นทางของผู้ใช้นี้:
${body}

กรุณาสรุปเป็น JSON ตามโครงสร้าง:
1. coreTheme: Core Transferable Skills & แกนกลางร่วมกันที่โอนย้ายข้ามแผนได้
2. blindSpot: Biggest Assumption / Risk และ Pivot Trigger (สัญญาณเตือนเมื่อควรเปลี่ยนแผน)
3. microStep: ก้าวแรกใน 7 วันข้างหน้าสำหรับทดสอบ Plan C
4. planInsights: array 3 ชิ้นสำหรับ Plan A, Plan B, Plan C โดยแต่ละชิ้นมี gain, cost, nextStep (สั้น กระชับ ชัดเจน)`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { plans } = readJsonBody(req);
    if (!Array.isArray(plans) || plans.length !== 3) {
      throw new HttpError(400, '`plans` must be an array of exactly 3 plans');
    }

    const data = await callGeminiJSON({
      systemText: SYSTEM_TEXT,
      promptText: buildPrompt(plans.map(sanitizePlan)),
      schema: SCHEMA
    });

    if (!Array.isArray(data.planInsights) || data.planInsights.length !== 3) {
      throw new HttpError(502, 'Gemini returned an unexpected structure');
    }
    return res.status(200).json(data);
  } catch (err) {
    return sendError(res, err, 'Gemini synthesis');
  }
}
