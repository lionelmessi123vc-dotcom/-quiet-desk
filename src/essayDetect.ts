/* Essay-ask detection for the level popup.
   The popup must fire BEFORE Zion answers whenever a student writes,
   pastes, or uploads an essay — including a photo of an essay with no
   caption, which the client cannot read. For an uncaptioned/generic
   photo we ask (with a "not an essay" escape) instead of guessing,
   because silently skipping the popup is the bug V reported. Clear
   math/worksheet/notes/identify asks never see it. */

export type EssayDetection = {
  isEssay: boolean;
  /* true when we are asking rather than sure (generic photo upload,
     long pasted prose): popup shows a "This isn't an essay" escape. */
  uncertain: boolean;
  /* Level named in the message itself ("AP essay"), if any. */
  explicitLevel: string | null;
};

const LEVELS = ["Regular", "Honors", "AP", "Dual Credit", "College"];

export function explicitEssayLevel(text: string): string | null {
  const t = text || "";
  if (/\b(ap|advanced placement)\b[^.?!]{0,30}\b(essay|english|lang|lit|writing|paper)\b/i.test(t)
    || /\b(essay|english|lang|lit|writing|paper)\b[^.?!]{0,30}\b(ap|advanced placement)\b/i.test(t)) return "AP";
  if (/\bdual[ -]?credit\b/i.test(t)) return "Dual Credit";
  if (/\bhonors?\b[^.?!]{0,30}\b(essay|english|writing|paper|class)\b/i.test(t)
    || /\b(essay|english|writing|paper)\b[^.?!]{0,30}\bhonors?\b/i.test(t)) return "Honors";
  if (/\b(college|university)\b[^.?!]{0,30}\b(essay|english|writing|paper|composition)\b/i.test(t)
    || /\b(essay|english|writing|paper|composition)\b[^.?!]{0,30}\b(college|university)\b/i.test(t)) return "College";
  if (/\b(regular|normal|standard|general)\b[^.?!]{0,30}\b(essay|english|writing|paper|class)\b/i.test(t)
    || /\b(essay|english|writing|paper)\b[^.?!]{0,30}\b(regular|normal|standard|general)\b/i.test(t)) return "Regular";
  return null;
}

const ESSAY_WORD = /\b(essay|composition|thesis statement|body paragraph|intro(?:duction)? paragraph|conclusion paragraph|persuasive (?:essay|writing|paper)|argumentative (?:essay|writing|paper)|english (?:class|essay|paper|writing)|writing (?:assignment|prompt))\b/i;
const PAPER_ASK = /\b(write|draft|fix|edit|revise|proofread|check|improve|grade|help|outline|plan|start)\b[^.?!]{0,40}\b(my|this|the|an|a)?\s*(paper|draft|paragraph|writing)\b/i;
const ESSAY_VERB = /\b(write|draft|compose|fix|edit|revise|proofread|check|improve|grade|mark|outline|plan|help|what'?s wrong|feedback)\b/i;

/* Clear non-essay signals: a photo/text that is plainly a problem,
   worksheet, notes summary, or identification ask skips the popup. */
function clearNonEssay(t: string): boolean {
  if (/\b(summarize|summarise|summary of)\b[^.?!]{0,40}\b(notes?|photo|page|chapter|article|text)\b/i.test(t)) return true;
  if (/\b(worksheet|homework|problem set|solve|calculate|compute|factor|simplify|graph|equation|quadratic|derivative|integral|balance (?:the|this|it)|stoichiometry)\b/i.test(t)) return true;
  if (/\d\s*[-+*/=×÷^]\s*\d/.test(t) || /\bf\s*\(\s*x\s*\)\s*=/i.test(t) || /[²³√∫∑]/.test(t)) return true;
  if (/^\s*(who|what|where) (?:is|are) (?:this|that|he|she|they)\b/i.test(t)) return true;
  if (/\b(what does (?:this|it) say|read this (?:sign|label|menu)|translate this)\b/i.test(t)) return true;
  return false;
}

/* Pasted draft: long prose with real sentences, not a numbered
   worksheet or a math dump. */
function looksLikePastedDraft(t: string): boolean {
  const words = t.trim().split(/\s+/).filter(Boolean);
  if (words.length < 80) return false;
  const sentences = (t.match(/[.!?]+(?:\s|$)/g) ?? []).length;
  if (sentences < 3) return false;
  const paragraphs = t.split(/\n\s*\n/).filter((p) => p.trim().split(/\s+/).length >= 15).length;
  const numbered = (t.match(/(?:^|\n)\s*\d{1,2}[.)]\s/g) ?? []).length;
  if (numbered >= 3) return false; // numbered worksheet, not an essay
  const digits = (t.match(/\d/g) ?? []).length;
  if (digits > t.length * 0.04) return false; // number-heavy: problem/data
  return paragraphs >= 2 || words.length >= 150;
}

export function detectEssayAsk(
  text: string,
  opts: { hasPhoto?: boolean; filename?: string } = {},
): EssayDetection {
  const t = (text || "").trim();
  const explicitLevel = explicitEssayLevel(t);
  const none: EssayDetection = { isEssay: false, uncertain: false, explicitLevel };
  const filename = (opts.filename || "").toLowerCase();
  const fileSaysEssay = /(essay|english|writing|draft|paper|composition)/.test(filename)
    && !/(worksheet|math|science|notes?)/.test(filename);

  // 1. Explicit essay writing/fixing/help in the message itself.
  if (ESSAY_WORD.test(t) && (ESSAY_VERB.test(t) || /\b(essay|composition)\s+(about|on|for)\b/i.test(t)
    || /\b(my|this|the) essay\b/i.test(t) || opts.hasPhoto)) {
    return { isEssay: true, uncertain: false, explicitLevel };
  }
  if (PAPER_ASK.test(t) && !clearNonEssay(t)) {
    return { isEssay: true, uncertain: false, explicitLevel };
  }
  if (fileSaysEssay && opts.hasPhoto) {
    return { isEssay: true, uncertain: false, explicitLevel };
  }

  // 2. Pasted draft with no instruction word (or a short one on top).
  if (looksLikePastedDraft(t) && !clearNonEssay(t.slice(0, 200))) {
    return { isEssay: true, uncertain: true, explicitLevel };
  }

  // 3. Photo upload we cannot read client-side. Captioned essay ->
  //    handled above. Uncaptioned or generic ("help me with this",
  //    "check this", "what's wrong") -> ask, with an escape, so an
  //    uploaded essay NEVER slips past the popup. Clear problem /
  //    worksheet / notes / identify captions skip it.
  if (opts.hasPhoto) {
    if (clearNonEssay(t)) return none;
    const generic = t.length === 0
      || /\b(help|check|fix|what'?s wrong|is this (?:right|correct|good)|feedback|grade)\b/i.test(t)
      || t.split(/\s+/).length <= 6;
    if (generic) return { isEssay: true, uncertain: true, explicitLevel };
  }

  return none;
}

export { LEVELS as ESSAY_LEVELS_LIST };
