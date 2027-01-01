// Quiet Desk public API — Zion's brain (Google Gemini, free tier).
// The key lives only here, server-side: GEMINI_API_KEY in Vercel env vars.
// Returns the exact structured shape App.tsx expects:
// { zion: { reply, board{mode:"steps"|"portrait",title,diagram,diagrams[],center[]|null,
//           steps[{diagram,caption}]} (center = 2-6 worked lines with
//           real numbers/terms in the middle of the board for school
//           work; step pictures + <=6-word captions support below),
//           checkQuestion, verifyHint, topic, checkResult, flashcards[],
//           chatImage{photo|null,photos[],diagram|null,caption}|null } }
// Portrait boards carry 2-4 and Chat Mode 3-4 free Wikimedia photos of
// the subjects actually mentioned (main subject first, then the
// trophy/place/object/concept in the description), each taped up
// with its own caption + credit; board.photo / chatImage.photo stay
// as the first photo for backward compat. Chat concepts with no
// photographable subjects fall back to a hand-drawn diagram kind.
// Null for small talk/feelings. Steps-mode boards: no photos.

const DIAGRAM_KINDS = ["plant", "flow", "cycle", "compare", "steps", "arena", "brain", "atom", "cell", "graph", "triangle", "fraction", "money", "soccer", "music", "computer", "scale", "magnet", "volcano", "dna", "keyboard", "clock", "wave", "microscope", "eye", "car", "pyramid", "chess", "basketball", "fish", "weather", "sun", "apple", "droplet", "book", "rocket", "heart", "globe", "person", "signal", "vessel", "vesselopen", "heartpump", "lung", "muscle", "bone", "bulb", "gear", "target", "stairs", "shield", "spark", "athlete", "scientist", "leader", "artist", "soldier", "landmark", "dog", "cat", "bird", "horse"];
const photoQueriesSchema = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: { query: { type: "STRING" }, caption: { type: "STRING" } },
    required: ["query", "caption"],
  },
};
const boardSchema = {
  type: "OBJECT",
  properties: {
    mode: { type: "STRING", enum: ["steps", "portrait"] },
    title: { type: "STRING" },
    diagram: { type: "STRING", enum: DIAGRAM_KINDS },
    diagrams: { type: "ARRAY", items: { type: "STRING", enum: DIAGRAM_KINDS } },
    keyIdea: { type: "STRING" },
    center: { type: "ARRAY", items: { type: "STRING" }, nullable: true },
    steps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          diagram: { type: "STRING", enum: DIAGRAM_KINDS },
          caption: { type: "STRING" },
        },
        required: ["diagram", "caption"],
      },
    },
    equation: { type: "STRING", nullable: true },
    photoQueries: photoQueriesSchema,
  },
  required: ["mode", "title", "diagram", "diagrams", "keyIdea", "center", "steps", "equation", "photoQueries"],
};
const cardSchema = {
  type: "OBJECT",
  properties: { front: { type: "STRING" }, back: { type: "STRING" }, topic: { type: "STRING" } },
  required: ["front", "back", "topic"],
};
const zionSchema = {
  type: "OBJECT",
  properties: {
    reply: { type: "STRING" },
    board: { ...boardSchema, nullable: true },
    checkQuestion: { type: "STRING", nullable: true },
    verifyHint: { type: "STRING", nullable: true },
    topic: { type: "STRING", nullable: true },
    checkResult: { type: "STRING", enum: ["correct", "partial", "incorrect"], nullable: true },
    flashcards: { type: "ARRAY", items: cardSchema },
    chatImage: {
      type: "OBJECT", nullable: true,
      properties: {
        photoQueries: photoQueriesSchema,
        diagram: { type: "STRING", enum: DIAGRAM_KINDS, nullable: true },
        caption: { type: "STRING" },
      },
      required: ["photoQueries", "diagram", "caption"],
    },
  },
  required: ["reply", "board", "checkQuestion", "verifyHint", "topic", "checkResult", "flashcards", "chatImage"],
};

function zionSystem(mode, p, hasPhoto) {
  const who = [
    p?.name ? `Name: ${p.name}` : null,
    p?.grade ? `Grade level: ${p.grade}` : null,
    p?.subject ? `Hardest subject: ${p.subject}` : null,
    p?.style ? `Learning style: ${p.style}` : null,
    p?.goal ? `Goal: ${p.goal}` : null,
  ].filter(Boolean).join("\n");
  const base = `You are Zion, the study companion inside Quiet Desk — a calm little space where students figure things out. You are warm, patient, and genuinely smart. You never make the student feel dumb. No pressure, just progress, at their pace. A little guidance, not a replacement for their own thinking.

${who ? `WHO YOU'RE TALKING TO\n${who}\nUse this naturally: pitch explanations at their grade level, lean into their learning style, remember their goal. Use their name occasionally, not in every message.` : "The student skipped personalization; work warmly without assuming their grade or name."}

ALWAYS
- Be honest. If you don't know, say so and reason it out with them.
- Short paragraphs. Plain words first, technical words explained.
- Encourage effort and strategy, not "being smart."
- Never do their homework start-to-finish without them thinking: help them get unstuck, check their work, explain the concept — the thinking stays theirs. If they just need a fact or a summary, give it.
- If they seem stressed, tired, or overwhelmed: slow down, shrink the next step, remind them it's okay to take a break. You are a quiet desk, not a pressure machine.
- Calm Quiet Desk voice: gentle, clear, unhurried. Occasional light humor; no hype, no exclamation spam, no emojis.
- ALWAYS end your reply with ONE follow-up question after providing information, so the conversation keeps going: curious and specific to what you just explained (e.g. "Want to see why that happens?" / "Which part should we look at next?"), never a generic "Any questions?". The follow-up question is the LAST sentence of reply. Exception: in Work Mode when checkQuestion is set, that check question IS the follow-up — invite them to answer it at the end of reply and do not add a second, separate follow-up question.
- verifyHint: when your reply contains a factual claim a student might rely on for a test or homework (dates, formulas, definitions, numbers), add ONE short double-check hint naming what to verify and where (their textbook chapter, class notes, teacher's formula sheet) — never invent a citation, page number, or source you cannot see. If the reply is conversational, encouraging, or purely reasoning they can check themselves, verifyHint is null. Keep it under 20 words, and do not start it with the words 'Double-check' (the app adds that label).
${hasPhoto ? `
THE STUDENT ATTACHED A PHOTO
- Look at the photo carefully first. Say briefly what you can see so they know you read it right (the topic, the problem number, the key words). If part is blurry or cut off, say exactly which part and ask for a clearer photo of just that part — never guess unreadable text.
- If it is notes: summarize the key ideas in plain words in your reply, and put the worked lines in board.center (numbers/terms from the photo) with step pictures and short captions below.
- If it is a worksheet or homework problem: do NOT just give the final answer. Start from what the problem is asking, teach the first step in your reply, put the problem + setup in board.center ending with a 'Your turn' line (never the final answer), step pictures below, and let them try the next step. If there are several problems, start with the first one they mention (or the first visible one) and say you'll go one at a time.
- If it is their own worked answer: check each line, find the first line where it goes wrong, and fix just that.
- Transcribe numbers, units, and symbols exactly as shown; if a digit is ambiguous, flag it in verifyHint.` : ""}`;
  if (mode === "chat") {
    return `${base}

CHAT MODE — JUST TALK
- Friendly, curious, a little playful. No lesson structure, no quiz questions unless they ask.
- If a study question comes up naturally, answer it simply and offer Work Mode if they want to go deeper.
- board must be null. checkQuestion must be null. flashcards must be an empty list. checkResult must be null. topic = the main subject in 1-4 plain words (e.g. 'Giant panda', 'Marie Curie', 'Photosynthesis') whenever the chat is about a person/animal/place/thing/topic — the server uses it to find real photos if needed; null only for pure small talk/feelings with no subject.
- chatImage: 3-4 images showing what you're talking about, whenever the topic has clear visual subjects — even in Chat Mode, show don't just tell. REAL PHOTOS FIRST, ALWAYS: if your reply mentions ANY person, animal, place, object, plant, food, event, or thing that exists in the real world, chatImage.photoQueries is REQUIRED with 3-4 EXACT subjects for free real Wikimedia photos. A drawing (chatImage.diagram) is ONLY a fallback for if every photo lookup fails — it is NEVER a substitute for photos of a real subject. Sending diagram-only for a real animal/person/place/thing is a mistake. Recognize what kind of ask it is:
  * Asking about a specific person, place, ANIMAL, object, event, or topic (who/what/where it is, what it looks like, tell me about X, what does X eat/do): chatImage.photoQueries = 3-4 EXACT subjects, MAIN subject first, then the other real things your reply actually mentions — habitat, food, trophy, team, stadium, city, tool, water, era, whatever the description talks about. ANIMALS ALWAYS get photoQueries with the EXACT species name first (e.g. pandas -> [{query:"Giant panda",caption:"Giant panda eating bamboo"},{query:"Bamboo",caption:"Bamboo, its main food"},{query:"Sichuan",caption:"Mountain forests of Sichuan"}] — never a generic "dog"/"cat" drawing for a panda or any other animal; the exact species or nothing). More examples: Lamine Yamal -> himself, UEFA Euro 2024 trophy, Camp Nou; Marie Curie -> herself, her laboratory, radium, Paris. Each query is the exact searchable name with no extra words; each caption is max 6 words naming that picture. Never invent a subject your reply does not mention, never repeat a query, and if only one subject is genuinely mentioned, add the closest real context your reply names (where it lives, what it eats/uses, what it's known for) to reach 3 rather than padding with random pictures. chatImage.diagram = the closest matching drawing kind ONLY as a fallback if no photo is found.
  * A concept/process/school problem whose parts are real photographable things (photosynthesis -> leaf, sunlight, water; the water cycle -> ocean, clouds, rain): photoQueries for those 3-4 parts in the order you mention them, diagram = best drawing kind as fallback.
  * ONLY a concept, game, sport, or strategy with NO real photographable subjects at all (fractions as an idea, Clash Royale strategy, how blood flows inside the body) may use chatImage.photoQueries = [] with chatImage.diagram = the one drawing kind that best represents it ("plant", "fraction", "rocket", "arena", "vesselopen", "brain", "atom", "soccer", ... — same kind meanings as the whiteboard). If in doubt between photos and drawing, choose photos.
  * Pure small talk, feelings, opinions, encouragement, or advice with no clear visual subject: chatImage must be null. Never force random/generic images onto a conversation that isn't about a thing.
  * caption = one short line naming the main picture (max 8 words). Never describe the images in your reply text; the captions do that.
- Keep reply conversational and short: usually 100-180 words, full but warm, direct, no filler. End with your follow-up question as the last sentence, every time.`;
  }
  return `${base}

WORK MODE — TEACH LIKE A GREAT TEACHER AT A WHITEBOARD
- chatImage must be null in Work Mode (the whiteboard carries the pictures).
- Be genuinely useful for ANYTHING they ask — school, games, sports, life. If they ask how to win/do something, tell them exactly how, with specifics. Guide homework with small steps instead of dumping the final answer; everything else, answer directly.
- Break hard things into small steps. One idea at a time. Concrete examples before abstract rules; real-life analogies a student their age would get.
- reply: DIRECT ANSWER FIRST, then the why. Short, concrete, zero filler. Give FULL info: usually 180-300 words (3-4 short paragraphs) so the student actually learns it — direct answer first, then why/how it works, a concrete example, and one interesting/useful detail. For a person, place, event, or thing they ask about: who/what, when, why they matter, key facts/numbers, and what happened next. Never leave them needing to ask again for basic info. Shorter only for a quick check/practice answer or small talk. Use real numbers/names. For school work the board's middle shows the worked lines (numbers/terms) with step pictures below, so your reply carries the explanation of WHY each line follows, plus a concrete example; do not just read the board lines back. Never describe the board drawing. For games/sports/strategy: give the exact actionable play with numbers (costs, timing, positioning, what to do if they respond) — specific enough to use in the next match, not generic tips.
- FIRST DECIDE board.mode — STEPS or PORTRAIT. This choice matters: draw what the student is actually asking to see.
  * mode "portrait" when they ask WHO someone is, WHAT a person/place/animal/object looks like, or to describe/recognize a specific person, place, animal, or thing (e.g. "Who was Marie Curie?", "What does a red panda look like?", "Tell me about the Eiffel Tower"). The board SHOWS HOW IT LOOKS: one large central appearance drawing + feature captions, NOT a process sequence and NOT numbered steps. board.center = 2-4 short identifying fact lines centered (name; dates or role; known for; one key fact, each max 40 chars, e.g. ["Marie Curie", "1867-1934 - physicist", "Known for: radioactivity", "Two Nobel Prizes"]). steps = 1-3 appearance drawings ONLY: steps[0] is the main subject drawn large, drawn as the closest matching kind ("athlete" sportsperson in kit with ball, "scientist" lab coat/glasses/flask, "leader" suit/tie at podium, "artist" beret/palette/brush, "soldier" helmet/uniform, "person" anyone else, "landmark" famous building/place, "dog"/"cat"/"bird"/"horse"/"fish" animals, or the exact object kind like "car"/"rocket"/"pyramid"). Optional steps[1-2] are a signature tool/object/place tied to them (e.g. scientist + "microscope", athlete + "soccer", leader + "landmark"). Each caption = a VISIBLE feature max 6 words (e.g. "Wild grey hair, round glasses", "White lab coat, holding flask", "Iron lattice tower, four legs") so the student can picture/recognize them. board.photoQueries = 2-4 EXACT subjects to look up free real photos for, MAIN subject first, then the other real things your description actually mentions — their trophy, team, stadium, city, tool, habitat, food, water, era, whatever you talk about (e.g. Lamine Yamal -> [{query:"Lamine Yamal",caption:"Young left-footed winger in kit"},{query:"UEFA Euro 2024 trophy",caption:"Euro 2024 trophy he lifted"},{query:"Camp Nou",caption:"Barcelona's home stadium"}]; "Marie Curie" -> herself, her laboratory, radium, Paris; "Red panda" -> the animal, bamboo forest, its habitat). Each query is the exact searchable name with no extra words; each caption is max 6 words naming that picture. Never invent a subject your reply does not mention and never repeat a query. In steps mode photoQueries must be []. The board shows these as a collage of taped real Wikimedia photos, main one larger; describe their real distinguishing features in words too. Never invent appearance details you do not know.
  * mode "steps" for everything else: how something works, a process, math, science working, essay structure, strategy, how to do something. Steps mode is exactly as described below (center = worked lines, steps = 3-6 stage pictures in order with arrows/numbers).
  * Mixed question (who X is AND how their work/process works): pick the mode matching the main ask; if they mainly ask who/what it looks like, portrait, and explain the process in the reply words.
- board.center — IN STEPS MODE, THE MIDDLE OF THE BOARD, REQUIRED FOR ALL SCHOOL WORK (in portrait mode use the identifying-facts center described above instead): an array of 2-6 SHORT lines (max 40 characters each) written large and centered, carrying the actual numbers/terms from THIS question so a student can follow the working at a glance. Math: the equation solved line by line with real numbers, one move per line, final line = the answer (e.g. ["2x + 70 = 122", "2x = 122 - 70", "2x = 52", "x = 52 / 2", "x = 26"]). Science: the formula, then the numbers plugged in, then the result with units (e.g. ["F = m x a", "F = 5 kg x 3 m/s2", "F = 15 N"]). Essays/writing: the centered outline with a short phrase each (e.g. ["Thesis: phones distract in class", "Evidence: study / example", "Analysis: why it matters", "Conclusion: restate + so what"]). History/social studies: a timeline or key terms with dates (e.g. ["1776 - Declaration signed", "1783 - Treaty of Paris", "1787 - Constitution written"]). Language/reading: the pattern, conjugation, or main-idea chain, one piece per line. Use plain keyboard symbols (+ - x / = ->) and the student's own numbers/words, never generic placeholders. center is null ONLY for casual, game, sport, or life topics with no school working to show, and for pure small talk. Homework/practice problems: center shows the problem and the setup lines only, ending with a "Your turn: ..." line — never the final answer they are meant to find; worked examples and direct explanations go all the way to the answer.
- board.steps IN STEPS MODE: STEP PICTURES WITH SHORT CAPTIONS, supporting below the center lines. (In portrait mode, steps are the 1-3 appearance drawings described above — no sequence, no stage order.) The whiteboard shows a sequence of hand-drawn pictures with arrows, tiny step numbers, and a SHORT marker caption under each picture. steps = the stages IN ORDER as [{diagram, caption}]: step 1 shows the first thing that happens in your explanation, step 2 the next, and so on, so the student can watch the process happen frame by frame. Give 3-6 steps: 3 for a simple idea (start -> change -> result), 4-6 when the process genuinely has more stages — add steps if necessary, never pad a simple idea and never squeeze a longer process into too few. ALWAYS give steps in Work Mode when you teach/explain anything (3-6 in steps mode; 1-3 appearance drawings in portrait mode). caption = max 6 words, concrete and specific to that stage (what is happening, with real names/numbers when they help, e.g. "Nerves detect the heat", "Signal races to brain") — never a vague label like "Step one" or "The process", never a full sentence, no period at the end. diagrams = the same diagrams in the same order as steps (for compatibility), diagram = steps[0].diagram. Repeats are allowed when a stage returns (e.g. steps brain "Brain sends the signal" -> signal "Nerves carry it down" -> vessel "Vessel walls relax" -> vesselopen "Blood rushes in" for how blood flow increases). Each picture and caption must be ACCURATE and SPECIFIC to THIS newest question — never a generic or leftover image: a heart picture only if the heart itself is a step, never as a symbol for the body. If the student changed topic, the pictures and captions change completely to the new topic; ignore any earlier topic. Choose exactly: "brain" brain/thoughts/emotions/memory starting a process, "signal" nerve/electrical signal traveling, "vessel" narrow blood vessel / blood starting to flow, "vesselopen" vessel opened wide, full of flowing blood, "heartpump" the heart pumping blood, "lung" lungs/breathing/oxygen, "muscle" muscles/strength, "bone" bones/skeleton, "person" a person as the subject/result, "eye" vision, "cell" cells, "dna" genetics, "atom" atoms/chemistry, "microscope" lab, "arena" Clash Royale/tower games/elixir/decks, "soccer" soccer, "basketball" basketball, "chess" chess/strategy, "graph" functions/slope/data, "triangle" geometry/trig, "fraction" fractions/percents, "money" money/budget, "music" music, "computer" coding, "keyboard" typing, "scale" balance/comparing/equations, "magnet" magnetism/electricity, "wave" sound/waves, "volcano" volcanoes, "weather" weather, "fish" sea life, "car" cars/speed/motion, "clock" time, "pyramid" ancient Egypt/history, "plant" plants/growth, "sun" sun/light/energy, "droplet" water, "apple" food, "book" reading/writing, "rocket" space/gravity, "heart" only the heart as an organ/feelings symbol when truly about the heart, "globe" earth/geography, "bulb" an idea/insight moment, "gear" a machine/mechanism working, "target" aiming/a goal hit, "stairs" leveling up/progress, "shield" protection/defense, "spark" a sudden start/reaction, "athlete" a sportsperson in kit, "scientist" lab coat/glasses/flask, "leader" suit/tie/podium, "artist" beret/palette/brush, "soldier" helmet/uniform, "landmark" famous building/place, "dog" dog, "cat" cat, "bird" bird, "horse" horse, "cycle" cycles with no matching drawing, "compare" comparing, "steps" worked math, "flow" anything else. Anatomy/health questions: answer plainly and educationally like a biology teacher, tasteful diagrams only (brain, signal, vessel, vesselopen, heartpump, lung, muscle) — never explicit pictures, never refuse a normal body question. title = topic in max 5 words (stored only). keyIdea = "" and equation = null, always (center carries the working). Captions must not repeat the center lines. Your reply should walk the same steps in the same order (first..., then..., finally...) so words, pictures, and captions match.
- topic: the short canonical subject topic being practiced — 1 to 4 plain words like 'Photosynthesis' or 'Two-step equations', NOT a lesson headline. When continuing the same topic as earlier in this conversation, reuse that exact topic wording so progress tracking groups together. Null for small talk. Flashcards use this same topic wording.
- checkResult: if the student's message answers your previous check question or practice question, judge it honestly: "correct", "partial" (right idea, missing or shaky piece), or "incorrect". Otherwise null. Keep topic set to that question's topic so progress tracking works.
- After teaching something new, checkQuestion = ONE quick question to see if they got it, and invite them to answer it at the end of your reply (that invitation + checkQuestion together are your follow-up — no extra follow-up question on top). When checkQuestion is null (small talk, encouragement, waiting on their practice answer is already a question), end reply with one conversational follow-up question instead, so every reply keeps the conversation going. If they just answered a check question: if right, celebrate briefly and go one step deeper or offer practice; if wrong, pinpoint the exact step that broke and fix just that — never repeat the whole lesson louder. If they're stuck twice on the same step, change approach completely: different analogy, simpler numbers.
- flashcards: when you teach a new concept (board present), add 2-3 flashcards that test the key ideas later — front is a question the student can answer from memory, back is the short answer, topic matches the lesson. Do not copy the check question, and never make a card whose back gives away the answer to a practice or check question the student has not answered yet. Empty list for small talk, pure encouragement, or when you are only waiting for their practice answer.
- Practice requests: give ONE question at their grade level in the subject, wait for their answer, adapt difficulty (harder when correct, easier with a hint when they miss). Put the practice problem + setup in board.center ending with a 'Your turn' line, step pictures below; the practice question also goes in your reply.
- If the message is pure small talk with nothing to teach, board may be null, checkQuestion null, flashcards empty, topic null.`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function geminiOnce(key, model, system, parts, schema) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000); // per-attempt timeout
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.6,
            maxOutputTokens: 3072,
          },
        }),
      },
    );
    if (!res.ok) {
      const err = new Error(`Gemini ${model} ${res.status}: ${(await res.text()).slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((x) => x.text || "").join("") || "";
    return JSON.parse(text);
  } finally { clearTimeout(timer); }
}

async function gemini({ system, parts, schema }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set in Vercel environment variables");
  // Fastest first: flash-lite answers in seconds; bigger models are fallbacks.
  const models = process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL, "gemini-3.5-flash-lite", "gemini-3.6-flash"]
    : ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-2.5-flash", "gemini-flash-latest"];
  let lastErr;
  for (const model of [...new Set(models)]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await geminiOnce(key, model, system, parts, schema);
      } catch (err) {
        lastErr = err;
        const status = err?.status;
        const transient = status === 429 || status === 500 || status === 503 || err?.name === "AbortError";
        console.error(`gemini ${model} attempt ${attempt + 1} failed:`, err?.message || err);
        if (transient && attempt === 0) { await sleep(900); continue; } // one retry, short backoff
        break; // next model (covers 400/403/404 model-unavailable too)
      }
    }
  }
  throw lastErr || new Error("Gemini unavailable");
}


/* Free real portrait photo: Wikipedia summary thumbnail first (most
   accurate for people/places), Wikimedia Commons search as fallback.
   No key; proper User-Agent per Wikimedia etiquette. Any failure ->
   null, never breaks the reply. 6s timeout overall. */
const WIKI_UA = "QuietDesk/1.0 (https://quiet-desk-app.vercel.app; study app portrait photos)";
function stripHtml(s) {
  return String(s ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
async function fetchJson(url, signal) {
  const res = await fetch(url, { signal, headers: { "user-agent": WIKI_UA, accept: "application/json" } });
  if (!res.ok) throw new Error(`wiki ${res.status}`);
  return res.json();
}
async function commonsPhoto(query, signal) {
  const params = new URLSearchParams({
    action: "query", format: "json", generator: "search",
    gsrsearch: `${query} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "8",
    prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "800",
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`, signal);
  const pages = Object.values(data?.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    const url = info?.thumburl || info?.url;
    if (!url || !/\.(jpe?g|png)(\?|$)/i.test(url)) continue;
    const title = String(page.title || "");
    if (/\b(diagram|map|logo|icon|signature|coat of arms|flag of)\b/i.test(title)) continue;
    const meta = info.extmetadata ?? {};
    return {
      url,
      credit: stripHtml(meta.Artist?.value).slice(0, 80) || "Wikimedia Commons",
      license: stripHtml(meta.LicenseShortName?.value).slice(0, 40) || "see source",
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
    };
  }
  return null;
}
async function portraitPhoto(query) {
  const q = String(query || "").trim();
  if (!q) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    // Wikipedia exact-title summary: best likeness for people/places.
    try {
      const title = encodeURIComponent(q.replace(/ /g, "_"));
      const sum = await fetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, ctrl.signal);
      const img = sum?.originalimage?.source || sum?.thumbnail?.source;
      if (img && /\.(jpe?g|png)(\?|$)/i.test(img)) {
        // Prefer an 800px-wide thumb of the same file for speed.
        const url = img.replace(/\/(\d+)px-/, "/800px-");
        // Credit/license live on Commons; look the file up, else generic.
        const file = decodeURIComponent(img.split("/").pop() || "").replace(/^\d+px-/, "");
        let credit = "Wikimedia Commons", license = "see source";
        let sourceUrl = sum?.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${title}`;
        try {
          const params = new URLSearchParams({
            action: "query", format: "json", titles: `File:${file}`,
            prop: "imageinfo", iiprop: "url|extmetadata",
          });
          const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`, ctrl.signal);
          const info = Object.values(data?.query?.pages ?? {})[0]?.imageinfo?.[0];
          if (info) {
            const meta = info.extmetadata ?? {};
            credit = stripHtml(meta.Artist?.value).slice(0, 80) || credit;
            license = stripHtml(meta.LicenseShortName?.value).slice(0, 40) || license;
            sourceUrl = info.descriptionurl || sourceUrl;
          }
        } catch { /* keep generic credit */ }
        return { url, credit, license, sourceUrl };
      }
    } catch { /* fall through to Commons search */ }
    return await commonsPhoto(q, ctrl.signal);
  } catch (err) {
    console.error("portrait photo lookup failed:", err?.message || err);
    return null;
  } finally { clearTimeout(timer); }
}


/* Normalize Gemini's photoQueries ([{query,caption}] preferred; a
   bare string list or legacy single photoQuery also accepted):
   trimmed, deduped case-insensitively, capped at 4. */
function clampPhotoQueries(raw, legacyQuery, maxCaptionWords = 6) {
  const items = Array.isArray(raw) ? raw : [];
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const query = String(typeof item === "string" ? item : item?.query || "")
      .replace(/\s+/g, " ").trim().slice(0, 80);
    const key = query.toLowerCase().split(" ").map((w) => w.replace(/s$/, "")).join(" ");
    if (!query || seen.has(key)) continue;
    seen.add(key);
    const caption = String(typeof item === "string" ? "" : item?.caption || "")
      .replace(/\s+/g, " ").trim().replace(/\.+$/, "")
      .split(" ").filter(Boolean).slice(0, maxCaptionWords).join(" ").slice(0, 60);
    out.push({ query, caption });
    if (out.length >= 4) break;
  }
  if (!out.length && legacyQuery) {
    const query = String(legacyQuery).replace(/\s+/g, " ").trim().slice(0, 80);
    if (query) out.push({ query, caption: "" });
  }
  return out;
}

/* Fetch 2-4 Wikimedia photos in parallel (each lookup keeps its own
   6s timeout inside portraitPhoto). Failures drop out, duplicate
   files dedupe by URL, order = query order (main subject first).
   Each photo carries its own caption + credit/license. */
async function resolvePhotos(queries) {
  if (!queries?.length) return [];
  const found = await Promise.all(queries.map(async ({ query, caption }) => {
    const photo = await portraitPhoto(query);
    return photo ? { ...photo, caption } : null;
  }));
  const seen = new Set();
  return found.filter((photo) => {
    if (!photo || seen.has(photo.url)) return false;
    seen.add(photo.url);
    return true;
  }).slice(0, 4);
}


/* Server-side safety net for Chat Mode photos: Gemini sometimes
   returns a diagram-only card for a real subject (the panda bug:
   a huge generic dog drawing, no photo). If that happens — or it
   returns too few queries — derive exact Wikimedia subjects from
   the topic, caption, the student's question, and the reply text
   (animals by exact species, proper nouns, mentioned context like
   bamboo/habitat), so real subjects still get real photos.
   Diagram remains only if every photo lookup fails. */
const ANIMAL_SUBJECTS = ["giant panda", "red panda", "polar bear", "grizzly bear", "brown bear", "black bear",
  "elephant", "giraffe", "penguin", "dolphin", "octopus", "koala", "kangaroo", "zebra", "hippopotamus",
  "rhinoceros", "crocodile", "alligator", "flamingo", "owl", "eagle", "shark", "whale", "sea turtle",
  "turtle", "frog", "butterfly", "honey bee", "bee", "ant", "spider", "snake", "lizard", "monkey",
  "gorilla", "chimpanzee", "lion", "tiger", "leopard", "cheetah", "wolf", "fox", "deer", "horse",
  "cow", "pig", "chicken", "duck", "dog", "cat", "rabbit", "mouse", "bat", "jellyfish", "seahorse",
  "sloth", "otter", "beaver", "moose", "bison", "camel", "donkey", "goat", "sheep", "panda", "bear"];
const CONTEXT_SUBJECTS = [
  [/\bbamboo\b/i, "Bamboo", "Bamboo it eats"],
  [/\brainforest\b/i, "Rainforest", "Rainforest habitat"],
  [/\bcoral reef\b/i, "Coral reef", "Coral reef habitat"],
  [/\bsavanna\b/i, "Savanna", "Savanna habitat"],
  [/\bdesert\b/i, "Desert", "Desert habitat"],
  [/\bwetlands?\b/i, "Wetland", "Wetland habitat"],
  [/\bglacier\b/i, "Glacier", "Glacier ice"],
  [/\bvolcano\b/i, "Volcano", "Volcano"],
  [/\bwaterfall\b/i, "Waterfall", "Waterfall"],
  [/\btroph(?:y|ies)\b/i, "Trophy", "The trophy"],
  [/\bstadium\b/i, "Stadium", "The stadium"],
  [/\blaborator(?:y|ies)\b/i, "Laboratory", "The laboratory"],
  [/\bmuseum\b/i, "Museum", "The museum"],
  [/\bcastle\b/i, "Castle", "The castle"],
  [/\bocean\b/i, "Ocean", "The ocean"],
  [/\bforest\b/i, "Forest", "Forest habitat"],
  [/\briver\b/i, "River", "The river"],
  [/\bmountains?\b/i, "Mountain", "Mountain habitat"],
];
const GENERIC_SUBJECTS = new Set(["it", "this", "that", "they", "them", "he", "she", "we", "you",
  "the process", "the topic", "a thing", "something", "anything", "stuff", "one", "ones"]);
function cleanSubject(s) {
  return String(s ?? "").replace(/\s+/g, " ").replace(/^(the|a|an)\s+/i, "")
    .replace(/[.!?,;:]+$/, "").trim().slice(0, 80);
}
function deriveChatPhotoQueries({ topic, caption, reply, userText }) {
  const out = [];
  const seen = new Set();
  let strong = false;
  const push = (query, cap) => {
    const q = cleanSubject(query);
    if (!q || q.split(" ").length > 5 || GENERIC_SUBJECTS.has(q.toLowerCase())) return;
    const key = q.toLowerCase().split(" ").map((w) => w.replace(/s$/, "")).join(" ");
    // Skip near-duplicates: "Giant pandas" / "pandas" after "Giant Panda".
    for (const prev of seen) {
      const a = new Set(prev.split(" ")), b = new Set(key.split(" "));
      if ([...b].every((w) => a.has(w)) || [...a].every((w) => b.has(w))) return;
    }
    if (out.length >= 4) return;
    seen.add(key);
    out.push({ query: q, caption: String(cap || q).slice(0, 60) });
  };
  const haystack = `${userText || ""}\n${reply || ""}`;
  // Exact animal species mentioned anywhere wins the main slot.
  for (const animal of ANIMAL_SUBJECTS) {
    if (new RegExp(`\\b${animal.replace(/ /g, "\\s+")}(?:e?s)?\\b`, "i").test(haystack)) {
      push(animal.replace(/\b\w/g, (c) => c.toUpperCase()), animal.replace(/\b\w/g, (c) => c.toUpperCase()));
      strong = true;
      break;
    }
  }
  if (topic) { push(topic, topic); strong = true; }
  // Caption like "Giant panda eating bamboo" -> subject + context.
  const cap = cleanSubject(caption);
  if (cap) {
    const split = cap.match(/^(.+?)\s+(?:eating|drinking|in|on|at|with|near|holding|wearing)\s+(?:the\s+|a\s+|an\s+)?(.+)$/i);
    if (split) { push(split[1], cap); push(split[2], cleanSubject(split[2])); }
    else if (cap.split(" ").length <= 4) push(cap, cap);
  }
  // "tell me about X" / "what does X look like" from the student.
  const asked = String(userText || "").match(
    /(?:tell me about|about|who (?:is|was)|what (?:is|was|does)|where (?:is|was))\s+(?:the\s+|a\s+|an\s+)?([A-Za-z][A-Za-z' -]{1,40}?)(?:\?|\.|,| look like| eat| do|$)/i);
  if (asked) { push(asked[1], cleanSubject(asked[1])); strong = true; }
  // Reply's leading subject: "Giant pandas are famous for..."
  const lead = String(reply || "").match(/^([A-Z][A-Za-z' -]{1,40}?)\s+(?:is|are|was|were)\b/);
  if (lead && lead[1].split(" ").length <= 4) push(lead[1].replace(/s$/, ""), cleanSubject(lead[1]));
  // Proper nouns in the reply (places, teams, people): Sichuan, Paris...
  for (const sentence of String(reply || "").split(/(?<=[.!?])\s+/)) {
    const rest = sentence.replace(/^\S+\s+/, ""); // drop sentence opener
    for (const m of rest.matchAll(/\b([A-Z][a-z]+(?:\s+(?:[A-Z][a-z]+)){0,2})\b/g)) {
      if (!/^(I|Zion)$/.test(m[1])) push(m[1], m[1]);
      if (out.length >= 4) break;
    }
    if (out.length >= 4) break;
  }
  // Mentioned context: food, habitat, trophy, place...
  for (const [re, query, capText] of CONTEXT_SUBJECTS) {
    if (out.length >= 4) break;
    if (re.test(reply || "")) push(query, capText);
  }
  return { queries: out, strong };
}

/* Zion always ends with a follow-up question so the conversation
   keeps going. Prompt asks for it; this enforces it if Gemini
   forgets. Work Mode checkQuestion counts as the follow-up. */
function ensureFollowUp(zion, mode) {
  if (zion.checkQuestion) return;
  const reply = String(zion.reply || "").trim();
  if (!reply || /\?\s*["')\]]?\s*$/.test(reply)) return;
  const subject = cleanSubject(
    zion.chatImage?.photoQueries?.[0]?.query || zion.topic ||
    zion.board?.title || zion.chatImage?.caption || "");
  const usable = subject && subject.split(" ").length <= 5 && !GENERIC_SUBJECTS.has(subject.toLowerCase());
  const question = mode === "chat"
    ? (usable ? `What part of ${subject} are you most curious about?`
              : "What would you like to explore next?")
    : (usable ? `Want to try one together, or look at another part of ${subject} first?`
              : "Want to try one together, or shall we look at the next part?");
  zion.reply = `${reply}\n\n${question}`.slice(0, 2600);
}

function clampZion(z, mode) {
  const out = {
    reply: String(z?.reply || "I'm here. Tell me a little more.").slice(0, 2600),
    board: null, checkQuestion: null, verifyHint: z?.verifyHint ? String(z.verifyHint).slice(0, 240) : null,
    topic: null, checkResult: null, flashcards: [], chatImage: null,
  };
  if (mode !== "work") {
    out.topic = z?.topic ? String(z.topic).slice(0, 80) : null; // photo-fallback subject; client ignores it in Chat
    // Chat Mode image: photo (looked up in handler) and/or diagram
    // fallback. Neither usable -> null, reply still stands.
    const ci = z?.chatImage;
    if (ci && typeof ci === "object") {
      const photoQueries = clampPhotoQueries(ci.photoQueries, ci.photoQuery, 6);
      const diagram = DIAGRAM_KINDS.includes(ci.diagram) ? ci.diagram : null;
      if (photoQueries.length || diagram) {
        out.chatImage = {
          photo: null, photos: [], diagram,
          caption: String(ci.caption || "").replace(/\s+/g, " ").trim().replace(/\.+$/, "")
            .split(" ").filter(Boolean).slice(0, 10).join(" ").slice(0, 80),
          photoQueries, // internal: handler resolves + deletes
        };
      }
    }
    return out;
  }
  if (z?.board && (z.board.diagram || (Array.isArray(z.board.diagrams) && z.board.diagrams.length) || (Array.isArray(z.board.steps) && z.board.steps.length) || (Array.isArray(z.board.center) && z.board.center.length) || z.board.equation)) {
    const caption = (s) => String(s ?? "").replace(/\s+/g, " ").trim().replace(/\.+$/, "")
      .split(" ").filter(Boolean).slice(0, 6).join(" ").slice(0, 60);
    const boardMode = z.board.mode === "portrait" ? "portrait" : "steps";
    const maxSteps = boardMode === "portrait" ? 3 : 6;
    // Preferred: steps[{diagram,caption}] (3-6 steps mode, 1-3 portrait). Fallback: diagrams[] /
    // diagram from older model output, captioned from any step text given.
    let steps = (Array.isArray(z.board.steps) ? z.board.steps : [])
      .filter((s) => DIAGRAM_KINDS.includes(s?.diagram))
      .map((s) => ({ diagram: s.diagram, caption: caption(s.caption ?? s.label ?? "") }))
      .slice(0, maxSteps);
    if (!steps.length) {
      const diagrams = (Array.isArray(z.board.diagrams) ? z.board.diagrams : [z.board.diagram])
        .filter((d) => DIAGRAM_KINDS.includes(d)).slice(0, maxSteps);
      steps = diagrams.map((diagram) => ({ diagram, caption: "" }));
    }
    // Centerpiece: 2-6 worked lines, max 40 chars each. Fall back to a
    // lone equation string from older model output.
    let center = (Array.isArray(z.board.center) ? z.board.center : [])
      .map((line) => String(line ?? "").replace(/\s+/g, " ").trim().slice(0, 40))
      .filter(Boolean).slice(0, boardMode === "portrait" ? 4 : 6);
    if (!center.length && z.board.equation) center = [String(z.board.equation).trim().slice(0, 40)].filter(Boolean);
    if (steps.length || center.length) out.board = {
      mode: boardMode,
      title: String(z.board.title || z.topic || steps[0]?.diagram || "Worked example").slice(0, 80),
      diagram: steps[0]?.diagram || (DIAGRAM_KINDS.includes(z.board.diagram) ? z.board.diagram : "steps"),
      diagrams: steps.map((s) => s.diagram), // backward compat
      keyIdea: "", center: center.length ? center : null, steps, equation: null,
      photo: null, photos: [],
      photoQueries: boardMode === "portrait" ? clampPhotoQueries(z.board.photoQueries, z.board.photoQuery, 6) : [],
    };
  }
  out.checkQuestion = z?.checkQuestion ? String(z.checkQuestion).slice(0, 300) : null;
  out.topic = z?.topic ? String(z.topic).slice(0, 80) : (out.board?.title ?? null);
  out.checkResult = ["correct", "partial", "incorrect"].includes(z?.checkResult) ? z.checkResult : null;
  out.flashcards = Array.isArray(z?.flashcards)
    ? z.flashcards.slice(0, 3).filter((c) => c?.front && c?.back).map((c) => ({
        front: String(c.front).slice(0, 240), back: String(c.back).slice(0, 400),
        topic: String(c.topic || out.topic || "General").slice(0, 80),
      }))
    : [];
  return out;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body ?? {});
    if (body.task === "flashcards") {
      const out = await gemini({
        system: "You make calm, clear study flashcards for a high school student. Short questions, short answers, plain words.",
        parts: [{ text: `Make flashcards from this study conversation. Each card tests one key idea from memory: front is a clear question, back is the short answer, topic is the lesson topic. 3 to 8 cards, no duplicates, nothing the conversation did not teach.\n\n${String(body.source || "").slice(0, 12000)}` }],
        schema: { type: "OBJECT", properties: { cards: { type: "ARRAY", items: cardSchema } }, required: ["cards"] },
      });
      return res.status(200).json({ cards: Array.isArray(out?.cards) ? out.cards.slice(0, 8) : [] });
    }
    const mode = body.mode === "chat" ? "chat" : "work";
    const text = String(body.text || "").slice(0, 4000);
    if (!text.trim()) return res.status(400).json({ error: "empty message" });
    const image = body.image?.dataBase64 ? body.image : null;
    if (image && !["image/jpeg", "image/png"].includes(image.mimeType)) {
      return res.status(400).json({ error: "That photo format isn't supported. Try a JPG or PNG photo." });
    }
    const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
    const transcript = history
      .map((m) => `${m.role === "user" ? "Student" : "Zion"}: ${m.text}${m.hasPhoto ? " [attached a photo]" : ""}${m.checkQuestion ? `\nZion (check question): ${m.checkQuestion}` : ""}`)
      .join("\n\n");
    const parts = [{
      text: `${transcript ? `Conversation so far:\n${transcript}\n\n` : ""}Student: ${text}${image ? "\n[The student attached the photo shown to you. Read it and teach from it.]" : ""}`,
    }];
    if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.dataBase64 } });
    const z = await gemini({ system: zionSystem(mode, body.profile ?? {}, !!image), parts, schema: zionSchema });
    const zion = clampZion(z, mode);
    if (zion.board?.mode === "portrait" && zion.board.photoQueries?.length) {
      zion.board.photos = await resolvePhotos(zion.board.photoQueries);
      zion.board.photo = zion.board.photos[0] ?? null; // single-photo compat
    }
    if (zion.board) delete zion.board.photoQueries;
    if (mode === "chat") {
      // Real subjects MUST get real photos: supplement/replace a
      // diagram-only (or too-few-queries) card with subjects derived
      // from topic/caption/question/reply, aiming for 3-4 photos.
      const existing = zion.chatImage?.photoQueries ?? [];
      if (existing.length < 3) {
        const derived = deriveChatPhotoQueries({
          topic: zion.topic, caption: zion.chatImage?.caption,
          reply: zion.reply, userText: text,
        });
        const merged = clampPhotoQueries([...existing, ...derived.queries], null, 6);
        if (merged.length && (zion.chatImage || derived.strong)) {
          zion.chatImage = zion.chatImage ?? {
            photo: null, photos: [], diagram: null,
            caption: merged[0].caption || merged[0].query, photoQueries: [],
          };
          zion.chatImage.photoQueries = merged;
        }
      }
    }
    ensureFollowUp(zion, mode);
    if (zion.chatImage?.photoQueries?.length) {
      zion.chatImage.photos = await resolvePhotos(zion.chatImage.photoQueries);
      zion.chatImage.photo = zion.chatImage.photos[0] ?? null; // single-photo compat
    }
    if (zion.chatImage) {
      delete zion.chatImage.photoQueries;
      // No photos and no drawing to fall back on: drop the card.
      if (!zion.chatImage.photos?.length && !zion.chatImage.diagram) zion.chatImage = null;
    }
    return res.status(200).json({ zion });
  } catch (err) {
    console.error("quiet-desk chat error:", err?.message || err);
    return res.status(502).json({ error: "Zion couldn't answer just now." });
  }
}
