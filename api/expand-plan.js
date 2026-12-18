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

    const FIELD_LABELS = {
      title: 'ชื่อแผน',
      summary: 'ประโยคสรุป 1 บรรทัด',
      routine: 'กิจวัตรวันธรรมดา',
      year1: 'หมุดหมายปีที่ 1',
      year3: 'หมุดหมายปีที่ 3',
      year5: 'หมุดหมายปีที่ 5',
      questions: 'คำถามหรือสมมติฐานที่ต้องพิสูจน์'
    };
    const filled = Object.keys(FIELD_LABELS).filter((f) => clean[f].trim());
    const empty = Object.keys(FIELD_LABELS).filter((f) => !clean[f].trim());

    // Partial input is fine (e.g. only title + summary), but we need *something* to expand.
    if (filled.length === 0) {
      throw new HttpError(400, 'Please fill in at least one field of the plan first');
    }

    const filledText = filled.map((f) => `- ${FIELD_LABELS[f]} (${f}): ${clean[f]}`).join('\n');
    const emptyText = empty.length
      ? empty.map((f) => `- ${FIELD_LABELS[f]} (${f})`).join('\n')
      : '- (ไม่มี ผู้ใช้กรอกครบทุกช่องแล้ว)';

    const promptText = `ช่วยขยายความแผนชีวิต 5 ปีนี้ (${code}) ให้เห็นภาพชัดขึ้นเป็นภาษาไทย
ข้อมูลที่ผู้ใช้กรอกไว้แล้ว:
${filledText}

ช่องที่ผู้ใช้ยังไม่ได้กรอก:
${emptyText}

คำแนะนำ:
- ช่องที่กรอกแล้ว ให้ต่อยอดและเกลาให้ชัดขึ้นโดยรักษาเจตนาเดิม
- ช่องที่ยังว่าง ให้เสนอร่างที่สอดคล้องกับข้อมูลที่มี โดยไม่เดาเรื่องส่วนตัวเกินจริง
- คืนค่า JSON ที่มี summary (ประโยคสรุป 1 บรรทัด), routine (กิจวัตรวันธรรมดา), year1, year3, year5 (หมุดหมาย) และ questions (คำถามหรือสมมติฐานที่ต้องพิสูจน์) ครบทั้ง 6 ช่อง`;

    const result = await callGeminiJSON({
      systemText: SYSTEM_TEXT,
      promptText,
      schema: SCHEMA
    });

    // Always return all six string fields so the frontend contract is stable.
    const data = {};
    for (const f of ['summary', 'routine', 'year1', 'year3', 'year5', 'questions']) {
      data[f] = typeof result?.[f] === 'string' && result[f].trim() ? result[f].trim() : clean[f];
    }
    return res.status(200).json(data);
  } catch (err) {
    return sendError(res, err, 'Gemini expand');
  }
}
