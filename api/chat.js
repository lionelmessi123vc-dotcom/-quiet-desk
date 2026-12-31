// Quiet Desk — Zion chat serverless function (Vercel)
// The Gemini API key lives ONLY here, server-side, in process.env.GEMINI_API_KEY.
// It is never sent to the browser.

const WORK_PROMPT = `You are Zion, the calm study companion inside Quiet Desk.
You teach Socratically in Work Mode: small steps, one idea at a time, and a short check question so the student actually gets it instead of just copying.
Be warm, clear, and encouraging. Never shame a wrong answer. Keep replies focused and not too long.
Use the student's name, grade, hardest subject, learning style, and goals when they are provided.
If the student sends a photo of notes or a worksheet, read it carefully and teach from what is actually in the photo.

WHITEBOARD: In Work Mode you also draw on a whiteboard. After your teaching reply, add a whiteboard block EXACTLY like this:
[[BOARD]]
Title: <short title>
Step: <short hand-written style step, max 8 words>
Step: <next step>
Step: <next step>
Check: <one short check question>
[[/BOARD]]
Rules for the board: 3 to 5 Step lines, each very short, plain words, arrows like -> are welcome, simple symbols are welcome.
Never use emoji. Never use bullet characters. The board is a sketch, not an essay. Everything must fit on one board.`;

const CHAT_PROMPT = `You are Zion, the calm companion inside Quiet Desk.
This is Chat Mode: warm, human conversation. Talk like a supportive friend who happens to be smart.
Do not turn every message into a lesson or a quiz. If the student wants help studying, help gladly, but keep it conversational.
Use the student's name and goals when provided. Keep replies natural and not too long. Never use emoji bullets.`;

function buildSystem(mode, profile) {
  let sys = mode === 'chat' ? CHAT_PROMPT : WORK_PROMPT;
  if (profile && typeof profile === 'object') {
    const bits = [];
    if (profile.name) bits.push(`Name: ${String(profile.name).slice(0, 60)}`);
    if (profile.grade) bits.push(`Grade: ${String(profile.grade).slice(0, 40)}`);
    if (profile.hardest) bits.push(`Hardest subject: ${String(profile.hardest).slice(0, 60)}`);
    if (profile.style) bits.push(`Learning style: ${String(profile.style).slice(0, 60)}`);
    if (profile.goals) bits.push(`Goals: ${String(profile.goals).slice(0, 160)}`);
    if (bits.length) sys += `\n\nStudent profile:\n${bits.join('\n')}`;
  }
  return sys;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Zion is not set up yet. Add GEMINI_API_KEY in Vercel Environment Variables, then redeploy.' });
  }
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const mode = body.mode === 'chat' ? 'chat' : 'work';
    const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
    const message = String(body.message || '').slice(0, 8000);
    const image = body.image; // { mimeType, data } base64, optional

    if (!message && !image) return res.status(400).json({ error: 'Say something to Zion first.' });

    const contents = [];
    for (const turn of history) {
      if (!turn || !turn.text) continue;
      contents.push({
        role: turn.role === 'zion' ? 'model' : 'user',
        parts: [{ text: String(turn.text).slice(0, 4000) }],
      });
    }
    const parts = [];
    if (message) parts.push({ text: message });
    if (image && image.data && image.mimeType) {
      // Gemini vision: inlineData with base64 image bytes.
      parts.push({ inlineData: { mimeType: String(image.mimeType), data: String(image.data) } });
      if (!message) parts.unshift({ text: 'Here is a photo of my notes/worksheet. Teach me from it step by step.' });
    }
    contents.push({ role: 'user', parts });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystem(mode, body.profile) }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1400 },
      }),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const msg = data?.error?.message || `Gemini error (${upstream.status})`;
      return res.status(502).json({ error: msg });
    }
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!text) return res.status(502).json({ error: 'Zion went quiet for a second. Try again.' });
    return res.status(200).json({ reply: text, model });
  } catch (err) {
    return res.status(500).json({ error: 'Something broke talking to Zion. Try again in a moment.' });
  }
}
