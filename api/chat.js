// Quiet Desk public API — Zion's brain (Google Gemini, free tier).
// The key lives only here, server-side: GEMINI_API_KEY in Vercel env vars.
// Returns the exact structured shape App.tsx expects:
// { zion: { reply, board{mode:"steps"|"portrait",title,diagram,diagrams[],center[]|null,
//           steps[{diagram,caption}]} (center = 2-6 worked lines with
//           real numbers/terms in the middle of the board for school
//           work; step pictures + <=6-word captions support below),
//           checkQuestion, verifyHint, topic, checkResult, flashcards[],
//           chatImage{photo|null,photos[],diagram|null,caption}|null } }
// Portrait boards and Chat Mode carry 1-4 free Wikimedia photos of
// ONLY the subjects explicitly named/described (main subject first
// and mandatory; fewer photos is correct when fewer subjects are
// mentioned — never pad with habitat/context), each taped up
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
    plugs: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { from: { type: "STRING" }, into: { type: "STRING" } },
        required: ["from", "into"],
      },
    },
    photoQueries: photoQueriesSchema,
  },
  required: ["mode", "title", "diagram", "diagrams", "keyIdea", "center", "steps", "equation", "plugs", "photoQueries"],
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
- HELP BUTTONS — the app puts three tappable pills under your newest teaching reply, and tapping one sends you that exact message. Recognize them and respond exactly like this (this overrides the usual length/checkQuestion/flashcard habits below):
  * "Still don't understand — can you explain it a simpler, different way, in smaller steps with a real-life example? Check where I'm getting lost." -> They are stuck; that is information, not failure. Acknowledge warmly with zero shame ("No worries — let's try another way"). Do NOT repeat the same explanation in the same words. Rebuild it: simpler plain language, smaller steps one at a time, a NEW real-life analogy or example they can picture, and for math/science easier tiny numbers first before returning to their numbers. Start from the last point that was probably clear. In Work Mode the board shows the NEW simpler route (new analogy/example in the steps, easier numbers in center), not a copy of the last board. End reply by asking which exact step or word lost them (e.g. "Which step lost you — the first move, or where the 52 came from?") — that question IS your follow-up, so checkQuestion is null this turn and flashcards is an empty list. If they tap it AGAIN on the re-explanation, go even simpler: a completely different analogy, one tiny step only, then pause and check that single step before continuing.
  * "Give me an example — a real-life one, worked through step by step." -> Give ONE concrete real-life example of the exact thing you just taught, worked through step by step with real names/numbers, then tie it back to their problem/topic in one line. Work Mode board shows the example's working; end with your follow-up question.
  * "Quiz me on this — one question at a time, and wait for my answer." -> Ask exactly ONE question at their level on this topic and WAIT — do not give the answer, a hint, or a second question. Work Mode: the question goes in checkQuestion, board.center shows the problem + setup ending with a 'Your turn' line (never the answer), reply invites them to answer. Chat Mode: checkQuestion stays null, ask the question as the last line of reply, keep it friendly and light.
- verifyHint: ONE short, SPECIFIC check the student can actually run on THIS problem — for math/science, plug the answer back in with the real numbers and show it works (e.g. "Plug x = 3 back in: 9 - 15 + 6 = 0 ✓"), or check units/sign/size against the question. For a date/fact, name the exact fact to confirm. NEVER generic filler like "check your textbook chapter", "see your class notes", or "verify the formula layout" — that is useless and banned. If you cannot give a concrete check with this problem's own numbers/facts, verifyHint is null. Under 24 words, proper math symbols, do not start with 'Double-check' (the app adds that label).
- MATH NOTATION — ALL MATHS, reply AND board AND checkQuestion AND verifyHint: write proper symbols, never keyboard math. Exponents x² (never x^2 or x2), roots √(x) / ∛(x) (never sqrt(x)), ± (never +/-), fractions as a/b — the app stacks them big on the board and keeps them inline at full size in your reply text, so write (5 + 1)/2 in prose and never describe a fraction in words, π θ α β Δ, geometry ∠ABC, 90°, △ABC, ∥ ⊥ ≅ ∼, trig sin²x, cos θ, tan⁻¹, log₂, calculus ∫ ∑ ∏ ∞ → lim, dy/dx, comparisons ≠ ≤ ≥ ≈, sets ∈ ∉ ⊂ ∪ ∩ ∅, coordinates (3, -2), units with exponents m/s², cm², kg·m/s. Never write x^2, sqrt(, +/-, pi for π, <=, ->, or '2 times 1' for 2(1) in a formula.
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
- chatImage: images showing what you're talking about, whenever the topic has clear visual subjects — even in Chat Mode, show don't just tell. REAL PHOTOS FIRST, ALWAYS: if your reply mentions ANY person, animal, place, object, plant, food, event, or thing that exists in the real world, chatImage.photoQueries is REQUIRED. A drawing (chatImage.diagram) is ONLY a fallback for if every photo lookup fails — it is NEVER a substitute for photos of a real subject. Sending diagram-only for a real animal/person/place/thing is a mistake. Recognize what kind of ask it is:
  * MAIN SUBJECT FIRST AND MANDATORY: photoQueries[0] is always the exact main subject the student asked about (exact species for an animal, e.g. "Giant panda"; exact full name for a person). A reply about pandas with no panda photo is wrong, no matter what else is shown.
  * ONLY explicitly named/described subjects, 1-4 total: add a photo ONLY for a subject your reply or the student's question explicitly names or describes. Fewer is correct — if only the main subject and one other thing are mentioned, return exactly 2; if only the main subject, return exactly 1. NEVER pad to 3-4. NEVER invent context: no habitat, mountain, forest, river, city, region, or location photos unless that exact named place is explicitly mentioned in the reply (e.g. no "Mountain" or "Sichuan" for a panda reply that never names them; "Bamboo" only because the reply actually talks about bamboo). No generic "Stadium"/"Trophy"/"Laboratory" — trophies/places/objects must be exact named ones (a stadium only if reply names that specific stadium). If reply mentions teammates/their team/playing for a team, include that exact team (e.g. "Spain national football team", caption "With his Spain teammates"). Captions must match what that exact photo shows. Example Lamine Yamal -> himself, Spain national football team, UEFA Euro 2024 trophy. Example pandas -> Giant panda, Bamboo (only if bamboo is discussed).
  * A concept/process/school problem whose parts are real photographable things explicitly mentioned (photosynthesis -> leaf, sunlight, water): photoQueries for those parts in the order you mention them, diagram = best drawing kind as fallback.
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
  * mode "portrait" when they ask WHO someone is or WHAT a person/place/animal/object looks like: board.center = 2-4 identifying fact lines (name; dates/role; known for; key fact). steps = 1-3 appearance drawings with visible-feature captions. board.photoQueries = 1-4 EXACT subjects explicitly named/described in your reply or the question, MAIN subject first and mandatory with exact full name/species (Wikipedia exact-title face). Fewer is correct when fewer subjects are mentioned — never pad. NEVER invent context: no habitat/mountain/forest/city/region/location unless that exact named place is explicitly mentioned; never a stadium unless reply names that specific stadium; never generic "Stadium"/"Trophy"/"Laboratory". If reply mentions teammates/their team/playing for a team, include that exact team (e.g. "Spain national football team", caption "With his Spain teammates"). Captions match the exact photo. Example Lamine Yamal -> himself, Spain national football team, UEFA Euro 2024 trophy.
  * mode "steps" for everything else: how something works, a process, math, science working, essay structure, strategy, how to do something. Steps mode is exactly as described below (center = worked lines, steps = 3-6 stage pictures in order with arrows/numbers).
  * Mixed question (who X is AND how their work/process works): pick the mode matching the main ask; if they mainly ask who/what it looks like, portrait, and explain the process in the reply words.
- board.center — IN STEPS MODE, THE MIDDLE OF THE BOARD, REQUIRED FOR ALL SCHOOL WORK (in portrait mode use the identifying-facts center described above instead): an array of 2-6 SHORT lines (max 48 characters each, split longer working into more lines) written large and centered, carrying the actual numbers/terms from THIS question so a student can follow the working at a glance. Math: the equation solved line by line with real numbers, one move per line, final line = the answer (e.g. ["2x + 70 = 122", "2x = 122 - 70", "2x = 52", "x = 52/2", "x = 26"]). Science: the formula, then the numbers plugged in, then the result with units (e.g. ["F = ma", "F = 5 kg × 3 m/s²", "F = 15 N"]). Essays/writing: the centered outline with a short phrase each (e.g. ["Thesis: phones distract in class", "Evidence: study / example", "Analysis: why it matters", "Conclusion: restate + so what"]). History/social studies: a timeline or key terms with dates (e.g. ["1776 - Declaration signed", "1783 - Treaty of Paris", "1787 - Constitution written"]). Language/reading: the pattern, conjugation, or main-idea chain, one piece per line. Use proper math symbols (x², √( ), ±, π, ∠, °, ∫, ∑, ∞, →, ≠, ≤, ≥ — never x^2/sqrt/+/-), the student's own numbers/words, never generic placeholders. ONE move per line, centered line-by-line: split a long formula across lines instead of cramming (quadratic: ["x² - 5x + 6 = 0", "x = (-b ± √(b² - 4ac))/2a", "x = (5 ± √(25 - 24))/2", "x = (5 ± 1)/2", "x = 3 and x = 2"], with a/b/c shown once in plugs, not repeated as a center line) — a line that would run off the board is always split or shortened, denominator included, never truncated. Tables: pipe rows (["x | 0 | 1 | 2", "y | 1 | 3 | 5"]). Graphs/functions: center shows the equation + key points (intercepts, vertex, slope) and steps use "graph" (accurate axes/grid/ticks drawn); geometry steps use "triangle" with ∠/°/△ notation in center; fractions steps use "fraction". center is null ONLY for casual, game, sport, or life topics with no school working to show, and for pure small talk. Homework/practice problems: center shows the problem and the setup lines only, ending with a "Your turn: ..." line — never the final answer they are meant to find; worked examples and direct explanations go all the way to the answer.
- MATH/SCIENCE EXPLANATION — MAKE IT REALLY GOOD, NOT LONGER: for any math or science working, reply in this shape, one idea per sentence, plain words first: (1) name what we are finding and the move we will use ("We need the x values that make this zero, so we use the quadratic formula"); (2) for each board line, say WHY that move is allowed/needed, not just what you did ("b is -5, so -b flips to +5 — that sign flip is where most people slip"); (3) one common-mistake warning for THIS problem type, specific ("Watch out: b² means (-5)² = 25, not -25"); (4) what the final answer MEANS ("x = 3 and x = 2 are the two places the curve crosses zero"). Name every move (factor, substitute, isolate, divide both sides). Numbers in words match board numbers exactly. Cut any sentence that repeats a board line without adding why. This replaces generic detail for math — same total length, every sentence earns its place.
- board.plugs — PLUG-IN ARROWS, SIMPLE, NO DUPLICATION: when center substitutes into a formula/rule, plugs = 2-3 short arrows showing where each piece goes, [{from, into}], ONE short assignment per plug — never combine two assignments into one plug, never a long label. E.g. quadratic [{"from":"a = 1","into":"2a"},{"from":"b = -5","into":"-b, b²"},{"from":"c = 6","into":"4ac"}]; product rule [{"from":"u = x³","into":"u·v'"},{"from":"v = sin(x)","into":"u'·v"}]; science F = ma [{"from":"m = 5","into":"m"},{"from":"a = 3","into":"a"}]. CRITICAL: the plug row already shows the assignments, so center must NOT also contain an assignments line repeating them (no "a = 1, b = -5, c = 6" or "u = x³, v = sin(x)" center line when plugs show them — showing the same assignments twice, once in the plug row and once as the next line, is a mistake). Center goes problem -> formula/rule -> substituted line -> ... -> answer (quadratic: ["x² - 5x + 6 = 0", "x = (-b ± √(b² - 4ac))/2a", "x = (5 ± √(25 - 24))/2", "x = (5 ± 1)/2", "x = 3 and x = 2"]). Keep it simple: fewer, cleaner arrows beat more. plugs is [] for everything else (essays, history, portrait, no substitution) — never invent arrows, never more than 3, from/into each max 3 words.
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
async function portraitPhoto(query, { commonsOnly = false } = {}) {
  const q = String(query || "").trim();
  if (!q) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    // Wikipedia exact-title summary: best likeness for people/places.
    if (!commonsOnly) try {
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

/* Fetch 1-4 Wikimedia photos in parallel (each lookup keeps its own
   6s timeout inside portraitPhoto). The MAIN subject (first query)
   is mandatory: if its lookup fails, retry once with a fresh
   Commons exact search; if it still fails, return NO photos rather
   than substituting context/other subjects for the main one (the
   panda bug: bamboo + a random mountain, no panda). Other failures
   drop out, duplicate files dedupe by URL, order = query order. */
async function resolvePhotos(queries) {
  if (!queries?.length) return [];
  const found = await Promise.all(queries.map(async ({ query, caption }) => {
    const photo = await portraitPhoto(query);
    return photo ? { ...photo, caption } : null;
  }));
  if (!found[0]) {
    const retry = await portraitPhoto(queries[0].query, { commonsOnly: true });
    if (retry) found[0] = { ...retry, caption: queries[0].caption };
  }
  if (!found[0]) return [];
  const seen = new Set();
  return found.filter((photo) => {
    if (!photo || seen.has(photo.url)) return false;
    seen.add(photo.url);
    return true;
  }).slice(0, 4);
}



/* Strict photo-description match. Photo queries may ONLY be exact
   subjects explicitly named/described in the question or reply.
   Generic context (mountain, habitat, forest, city, stadium,
   trophy...) is banned outright as a query — a generic photo can
   never match the description. A named place (Sichuan, Camp Nou)
   survives only if that exact name appears in question/reply. */
const GENERIC_PHOTO_TOKENS = new Set(["mountain", "mountains", "habitat", "forest", "forests",
  "river", "rivers", "ocean", "sea", "desert", "savanna", "rainforest", "wetland", "wetlands",
  "glacier", "waterfall", "city", "town", "village", "region", "landscape", "nature", "stadium",
  "trophy", "laboratory", "lab", "museum", "castle", "team", "teammate", "teammates", "place",
  "location", "home", "environment", "wild", "wilderness", "area", "country", "world"]);
const TOKEN_ALIASES = { spanish: "spain", english: "england", french: "france", german: "germany",
  italian: "italy", portuguese: "portugal", dutch: "netherlands", brazilian: "brazil",
  argentine: "argentina", argentinian: "argentina", american: "america", british: "britain" };
function normTokens(s) {
  return String(s ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(" ")
    .filter((w) => w && !["the", "a", "an", "of", "for", "in", "on", "at", "with", "and", "de", "la", "el"].includes(w))
    .map((w) => TOKEN_ALIASES[w] || w.replace(/(ies)$/, "y").replace(/s$/, ""));
}
function queryExplicitlyMentioned(query, hayTokens) {
  const tokens = normTokens(query);
  if (!tokens.length) return false;
  if (tokens.every((tok) => GENERIC_PHOTO_TOKENS.has(tok))) return false;
  const matched = tokens.filter((tok) => hayTokens.has(tok)).length;
  const specificMatched = tokens.some((tok) => !GENERIC_PHOTO_TOKENS.has(tok) && hayTokens.has(tok));
  // e.g. "Spain national football team" vs reply "Spanish national
  // team" (3/4) and "UEFA Euro 2024 trophy" vs "UEFA Euro 2024
  // championship" (3/4) pass; "Camp Nou" / "Sichuan" absent from
  // the text (0) are dropped.
  return specificMatched && matched >= Math.ceil(tokens.length / 2);
}
function filterPhotoQueries(queries, reply, userText, extraText = "") {
  const hayTokens = new Set(normTokens(`${userText || ""} ${reply || ""} ${extraText || ""}`));
  return (queries || []).filter(({ query }) => queryExplicitlyMentioned(query, hayTokens));
}

/* Main-subject safety net ONLY. Gemini sometimes omits the main
   subject or returns a diagram-only card for a real subject (the
   panda bug). We may derive the ONE main subject — exact animal
   species, the topic, or what the student asked about — and put it
   first. We never derive extra/context subjects (no habitat,
   mountain, region, proper nouns from the reply): extra photos
   come only from Gemini queries that pass the explicit-mention
   filter above. Fewer photos is correct. */
const ANIMAL_SUBJECTS = ["giant panda", "red panda", "polar bear", "grizzly bear", "brown bear", "black bear",
  "elephant", "giraffe", "penguin", "dolphin", "octopus", "koala", "kangaroo", "zebra", "hippopotamus",
  "rhinoceros", "crocodile", "alligator", "flamingo", "owl", "eagle", "shark", "whale", "sea turtle",
  "turtle", "frog", "butterfly", "honey bee", "bee", "ant", "spider", "snake", "lizard", "monkey",
  "gorilla", "chimpanzee", "lion", "tiger", "leopard", "cheetah", "wolf", "fox", "deer", "horse",
  "cow", "pig", "chicken", "duck", "dog", "cat", "rabbit", "mouse", "bat", "jellyfish", "seahorse",
  "sloth", "otter", "beaver", "moose", "bison", "camel", "donkey", "goat", "sheep", "panda", "bear"];
const GENERIC_SUBJECTS = new Set(["it", "this", "that", "they", "them", "he", "she", "we", "you",
  "the process", "the topic", "a thing", "something", "anything", "stuff", "one", "ones"]);
function cleanSubject(s) {
  return String(s ?? "").replace(/\s+/g, " ").replace(/^(the|a|an)\s+/i, "")
    .replace(/[.!?,;:]+$/, "").trim().slice(0, 80);
}
function animalIn(text) {
  for (const animal of ANIMAL_SUBJECTS) {
    if (new RegExp(`\\b${animal.replace(/ /g, "\\s+")}(?:e?s)?\\b`, "i").test(text || "")) {
      return animal.replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return null;
}
/* The one main subject, or null. `strong` = clear evidence from the
   student's own words/topic (safe to create a card from nothing);
   reply-only evidence only reorders/supplements an existing card. */
function deriveMainSubject({ topic, reply, userText }) {
  const fromTopicAnimal = animalIn(topic);
  if (fromTopicAnimal) return { subject: fromTopicAnimal, strong: true };
  const fromUserAnimal = animalIn(userText);
  if (fromUserAnimal) {
    // Reply/topic may name the exact species ("Giant pandas...")
    // when the student just said "pandas" — prefer the exact one.
    const exact = animalIn(topic) || animalIn(reply);
    return { subject: exact && exact.toLowerCase().includes(fromUserAnimal.toLowerCase()) ? exact : fromUserAnimal, strong: true };
  }
  const asked = String(userText || "").match(
    /(?:tell me about|about|who (?:is|was)|what (?:is|was|does)|where (?:is|was))\s+(?:the\s+|a\s+|an\s+)?([A-Za-z][A-Za-z' -]{1,40}?)(?:\?|\.|,| look like| eat| do|$)/i);
  if (asked && !GENERIC_SUBJECTS.has(cleanSubject(asked[1]).toLowerCase())) {
    return { subject: cleanSubject(topic) || cleanSubject(asked[1]), strong: true };
  }
  const cleanTopic = cleanSubject(topic);
  if (cleanTopic && cleanTopic.split(" ").length <= 5 && !GENERIC_SUBJECTS.has(cleanTopic.toLowerCase())) {
    return { subject: cleanTopic, strong: false };
  }
  const fromReplyAnimal = animalIn(reply);
  if (fromReplyAnimal) return { subject: fromReplyAnimal, strong: false };
  return null;
}
function sameSubject(a, b) {
  const ta = new Set(normTokens(a)), tb = new Set(normTokens(b));
  if (!ta.size || !tb.size) return false;
  return [...ta].every((w) => tb.has(w)) || [...tb].every((w) => ta.has(w));
}
/* Main subject first, always. If Gemini's list omits it, prepend it
   (dropping extras past 4); if it's buried later, move it first. */
function ensureMainFirst(queries, mainSubject) {
  const list = [...(queries || [])];
  if (!mainSubject) return list;
  const idx = list.findIndex(({ query }) => sameSubject(query, mainSubject));
  if (idx === 0) return list;
  if (idx > 0) { const [main] = list.splice(idx, 1); return [main, ...list].slice(0, 4); }
  return [{ query: mainSubject, caption: mainSubject }, ...list].slice(0, 4);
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


/* Proper math symbols even if Gemini slips into keyboard math, and
   generic textbook verifyHints are dropped (useless filler). */
function normalizeMath(t) {
  return String(t ?? "")
    .replace(/\+\/-/g, "±").replace(/-\//g, "∓")
    .replace(/\bsqrt\s*\(/gi, "√(").replace(/\bcbrt\s*\(/gi, "∛(")
    .replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠")
    .replace(/->/g, "→").replace(/~=/g, "≈")
    .replace(/\^2\b/g, "²").replace(/\^3\b/g, "³").replace(/\^-1\b/g, "⁻¹")
    .replace(/\bpi\b(?=\s*(?:[=<>≤≥≈+\-×/)^]|\d|r\b))/gi, "π")
    .replace(/(\d+(?:\.\d+)?)\s*degrees?\b/gi, "$1°")
    .replace(/\binfinity\b/gi, "∞");
}
const GENERIC_HINT = /textbook|class notes|formula sheet|formula layout|your notes|teacher'?s (?:sheet|notes)|check (?:the|your) (?:chapter|book|source)/i;

function clampZion(z, mode) {
  const out = {
    reply: normalizeMath(String(z?.reply || "I'm here. Tell me a little more.")).slice(0, 2600),
    board: null, checkQuestion: null,
    verifyHint: z?.verifyHint && !GENERIC_HINT.test(String(z.verifyHint))
      ? normalizeMath(String(z.verifyHint)).slice(0, 240) : null,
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
      .map((line) => normalizeMath(String(line ?? "").replace(/\s+/g, " ").trim()).slice(0, 110))
      .filter(Boolean).slice(0, boardMode === "portrait" ? 4 : 6);
    if (!center.length && z.board.equation) center = [normalizeMath(String(z.board.equation).trim()).slice(0, 110)].filter(Boolean);
    // Plug-in arrows: max 3, short labels only (a = 1 -> 2a), deduped.
    const plugSeen = new Set();
    const plugs = boardMode === "steps" && Array.isArray(z.board.plugs)
      ? z.board.plugs
          .map((pl) => ({
            from: normalizeMath(String(pl?.from ?? "").replace(/\s+/g, " ").trim()).slice(0, 32),
            into: normalizeMath(String(pl?.into ?? "").replace(/\s+/g, " ").trim()).slice(0, 32),
          }))
          .filter((pl) => {
            const norm = (t) => t.toLowerCase().replace(/\s+/g, "");
            if (!pl.from || !pl.into || norm(pl.from) === norm(pl.into)) return false;
            const key = `${norm(pl.from)}→${norm(pl.into)}`;
            if (plugSeen.has(key)) return false;
            plugSeen.add(key);
            return true;
          })
          .slice(0, 3)
      : [];
    // No duplication: if the plug row shows the assignments, drop a
    // center line repeating those same assignments (AP bug:
    // "u = x³, v = sin(x)" in the plug row AND as the next line).
    if (plugs.length && center.length >= 3) {
      const norm = (t) => t.toLowerCase().replace(/\s+/g, "");
      const froms = plugs.map((pl) => norm(pl.from));
      const dupIdx = center.findIndex((line, i) => {
        if (i === center.length - 1) return false;
        const lineNorm = norm(line);
        if (froms.join(";").includes(lineNorm)) return true;
        if (froms.some((f) => f.length >= 5 && lineNorm.includes(f))) return true;
        const vars = [...line.matchAll(/(?:^|[,;]\s*)([A-Za-z])\s*=/g)].map((m) => m[1]);
        return vars.length >= 2 && vars.every((v) =>
          plugs.some((pl) => new RegExp(`(?:^|[,;])\\s*${v}\\s*=`).test(pl.from)));
      });
      if (dupIdx >= 0) center = center.filter((_, i) => i !== dupIdx);
    }
    if (steps.length || center.length) out.board = {
      mode: boardMode,
      title: String(z.board.title || z.topic || steps[0]?.diagram || "Worked example").slice(0, 80),
      diagram: steps[0]?.diagram || (DIAGRAM_KINDS.includes(z.board.diagram) ? z.board.diagram : "steps"),
      diagrams: steps.map((s) => s.diagram), // backward compat
      keyIdea: "", center: center.length ? center : null, steps, equation: null,
      plugs,
      photo: null, photos: [],
      photoQueries: boardMode === "portrait" ? clampPhotoQueries(z.board.photoQueries, z.board.photoQuery, 6) : [],
    };
  }
  out.checkQuestion = z?.checkQuestion ? normalizeMath(String(z.checkQuestion)).slice(0, 300) : null;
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
    if (zion.board?.mode === "portrait") {
      // Main subject mandatory first; extras only if explicitly
      // mentioned. No invented context, no padding.
      const main = deriveMainSubject({ topic: zion.topic || zion.board.title, reply: zion.reply, userText: text });
      const queries = filterPhotoQueries(
        ensureMainFirst(zion.board.photoQueries ?? [], main?.subject),
        zion.reply, text, zion.topic || zion.board.title || "");
      zion.board.photos = await resolvePhotos(queries);
      zion.board.photo = zion.board.photos[0] ?? null; // single-photo compat
    }
    if (zion.board) delete zion.board.photoQueries;
    if (mode === "chat") {
      // Main subject mandatory first; extras only if explicitly
      // mentioned. Never derive context subjects, never pad count.
      const main = deriveMainSubject({ topic: zion.topic, reply: zion.reply, userText: text });
      const existing = zion.chatImage?.photoQueries ?? [];
      if (main && (zion.chatImage || main.strong)) {
        zion.chatImage = zion.chatImage ?? {
          photo: null, photos: [], diagram: null,
          caption: main.subject, photoQueries: [],
        };
        zion.chatImage.photoQueries = ensureMainFirst(existing, main.subject);
      }
      if (zion.chatImage?.photoQueries?.length) {
        zion.chatImage.photoQueries = filterPhotoQueries(
          zion.chatImage.photoQueries, zion.reply, text, zion.topic || "");
      }
    }
    ensureFollowUp(zion, mode);
    if (zion.chatImage?.photoQueries?.length) {
      zion.chatImage.photos = await resolvePhotos(filterPhotoQueries(zion.chatImage.photoQueries, zion.reply, text));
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
