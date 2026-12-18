import { callGeminiJSON, HttpError, readJsonBody, sanitizePlan, sendError } from './_gemini.js';

const SYSTEM_TEXT =
  'คุณเป็น Critical Mentor แนว Odyssey Plan ที่ช่วยผู้ใช้ขยายความแผนชีวิต 5 ปีให้ชัดเจนและจับต้องได้ ตอบเป็นภาษาไทย กระชับ รักษาเจตนาเดิมของผู้ใช้ ห้ามเปลี่ยนทิศทางของแผน และเติมเฉพาะรายละเอียดที่สมเหตุสมผล';

const SCHEMA = {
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
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { plan, planCode } = readJsonBody(req);
    if (!plan || typeof plan !== 'object') {
      throw new HttpError(400, '`plan` is required');
    }
    const clean = sanitizePlan(plan);
    const code = String(planCode || 'Plan').slice(0, 40);

    const promptText = `ช่วยขยายความแผนชีวิต 5 ปีนี้ (${code}) ให้เห็นภาพชัดขึ้นเป็นภาษาไทย
ช่องที่ผู้ใช้เขียนไว้แล้วให้ต่อยอดจากข้อความเดิม ส่วนช่องที่ยังว่างให้เสนอร่างที่สอดคล้องกับชื่อแผนและบริบทอื่น ๆ
คืนค่า JSON ที่มี summary (ประโยคสรุป 1 บรรทัด), routine (กิจวัตรวันธรรมดา), year1, year3, year5 (หมุดหมาย) และ questions (คำถามหรือสมมติฐานที่ต้องพิสูจน์):
${JSON.stringify(clean, null, 2)}`;

    const data = await callGeminiJSON({
      systemText: SYSTEM_TEXT,
      promptText,
      schema: SCHEMA
    });
    return res.status(200).json(data);
  } catch (err) {
    return sendError(res, err, 'Gemini expand');
  }
}
