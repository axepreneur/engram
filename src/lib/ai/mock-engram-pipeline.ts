import {
  CaptureInput,
  ChangeRecord,
  Interaction,
  Person,
  ProcessedCaptureDraft,
  StructuredCaptureData,
} from "@/lib/types";
import {
  createId,
  createMemoryRecord,
  createPersonFromInteraction,
  defaultMemoryExtraction,
  emptyStructuredCapture,
} from "@/lib/engram";

const sentenceSplit = (raw: string) =>
  raw
    .split(/[\n.!?]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const summarize = (transcript: string) => {
  const sentences = sentenceSplit(transcript);
  if (!sentences.length) {
    return "No meeting summary available yet.";
  }

  return sentences.slice(0, 2).join(". ") + (sentences.length > 1 ? "." : "");
};

const extractName = (raw: string) => {
  const match =
    raw.match(/\b(?:with|met|saw|talked to|spoke with|caught up with)\s+([A-Z][a-z]+)\s+([A-Z][a-z]+)/i) ??
    raw.match(/\b([A-Z][a-z]+)\s+([A-Z][a-z]+)\b/);

  if (!match) return { firstName: "", lastName: "" };
  return { firstName: match[1], lastName: match[2] };
};

const extractCompany = (raw: string) => {
  const match = raw.match(/\b(?:at|from)\s+([A-Z][A-Za-z0-9&\-\s]+?)(?:,|\.|$)/);
  return match?.[1]?.trim() ?? "";
};

const extractRole = (raw: string) => {
  const match =
    raw.match(/\b(?:is|as|who is a|who's a)\s+([A-Za-z&\s]+?)\s+(?:at|from)\s+/i) ??
    raw.match(/\b([A-Z][A-Za-z\s&]+)\s+at\s+[A-Z]/);
  return match?.[1]?.trim() ?? "";
};

const pickSentences = (raw: string, keywords: string[]) =>
  sentenceSplit(raw).filter((sentence) =>
    keywords.some((keyword) => sentence.toLowerCase().includes(keyword)),
  );

const createChanges = (
  person: Person | undefined,
  structured: StructuredCaptureData,
  detectedAt: string,
): ChangeRecord[] => {
  const changes: ChangeRecord[] = [];
  const compareField = (
    category: ChangeRecord["category"],
    title: string,
    previousValue: string | undefined,
    nextValue?: string,
    confidence = 0.74,
  ) => {
    if (!nextValue || nextValue === previousValue) return;
    changes.push({
      id: createId("change"),
      category,
      title,
      previousValue,
      nextValue,
      summary: previousValue
        ? `${title} changed from ${previousValue} to ${nextValue}.`
        : `${title} added: ${nextValue}.`,
      detectedAt,
      confidence,
    });
  };

  compareField("company", "Company", person?.company, structured.company?.value, structured.company?.confidence ?? 0.72);
  compareField("role", "Role", person?.role, structured.role?.value, structured.role?.confidence ?? 0.72);
  compareField(
    "whereWeMet",
    "Where you met",
    person?.whereWeMet,
    structured.whereWeMet?.value,
    structured.whereWeMet?.confidence ?? 0.68,
  );

  const compareList = (
    category: ChangeRecord["category"],
    title: string,
    currentValues: string[],
    nextValues: string[],
  ) => {
    for (const value of nextValues) {
      if (currentValues.some((current) => current.toLowerCase() === value.toLowerCase())) continue;
      changes.push({
        id: createId("change"),
        category,
        title,
        nextValue: value,
        summary: `${title}: ${value}.`,
        detectedAt,
        confidence: 0.73,
      });
    }
  };

  compareList(
    "activeProjects",
    "New active project",
    person?.activeProjectsDetailed.map((item) => item.value) ?? [],
    structured.activeProjects.map((item) => item.value),
  );
  compareList(
    "concerns",
    "New concern",
    person?.latestConcerns.map((item) => item.value) ?? [],
    structured.concerns.map((item) => item.value),
  );
  compareList(
    "personalDetails",
    "New personal detail",
    person?.importantPersonalDetails.map((item) => item.value) ?? [],
    structured.personalDetails.map((item) => item.value),
  );

  return changes;
};

const matchPerson = (people: Person[], transcript: string) => {
  const lowered = transcript.toLowerCase();
  const scored = people
    .map((person) => {
      let score = 0;
      if (lowered.includes(person.fullName.toLowerCase())) score += 8;
      if (person.firstName && lowered.includes(person.firstName.toLowerCase())) score += 3;
      if (person.company && lowered.includes(person.company.toLowerCase())) score += 4;
      if (person.role && lowered.includes(person.role.toLowerCase())) score += 1;
      return { person, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best || best.score < 4) return undefined;
  return {
    person: best.person,
    confidence: Math.min(0.98, 0.55 + best.score / 20),
  };
};

const buildStructured = (
  input: CaptureInput,
  people: Person[],
  transcript: string,
  interactionId: string,
): { structured: StructuredCaptureData; matched?: Person; matchConfidence: number } => {
  const matched = matchPerson(people, transcript);
  const name = matched?.person
    ? { firstName: matched.person.firstName, lastName: matched.person.lastName }
    : extractName(transcript);
  const company = matched?.person?.company || extractCompany(transcript);
  const role = matched?.person?.role || extractRole(transcript);
  const whereWeMet =
    matched?.person?.whereWeMet ||
    pickSentences(transcript, ["met at", "met during", "saw at"])[0] ||
    "";
  const at = input.meetingDate;
  const structured = emptyStructuredCapture();

  if (name.firstName) structured.firstName = { value: name.firstName, confidence: 0.82, updatedAt: at, sourceInteractionId: interactionId };
  if (name.lastName) structured.lastName = { value: name.lastName, confidence: 0.82, updatedAt: at, sourceInteractionId: interactionId };
  if (company) structured.company = { value: company, confidence: 0.76, updatedAt: at, sourceInteractionId: interactionId };
  if (role) structured.role = { value: role, confidence: 0.7, updatedAt: at, sourceInteractionId: interactionId };
  if (whereWeMet) structured.whereWeMet = { value: whereWeMet, confidence: 0.64, updatedAt: at, sourceInteractionId: interactionId };

  const dates = Array.from(transcript.matchAll(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}\b/gi)).map((match) => match[0]);
  structured.importantDates = dates.map((value) => createMemoryRecord(value, at, 0.7, interactionId));
  structured.activeProjects = pickSentences(transcript, [
    "building",
    "launch",
    "raising",
    "hiring",
    "pilot",
    "rollout",
    "designing",
    "prototyping",
  ]).map((value) => createMemoryRecord(value, at, 0.8, interactionId));
  structured.goals = pickSentences(transcript, [
    "wants",
    "trying to",
    "hopes to",
    "goal",
    "target",
  ]).map((value) => createMemoryRecord(value, at, 0.76, interactionId));
  structured.concerns = pickSentences(transcript, [
    "worried",
    "concerned",
    "challenge",
    "problem",
    "stuck",
    "hard",
  ]).map((value) => createMemoryRecord(value, at, 0.8, interactionId));
  structured.personalDetails = pickSentences(transcript, [
    "partner",
    "husband",
    "wife",
    "daughter",
    "son",
    "moved",
    "baby",
    "family",
    "dog",
    "cat",
  ]).map((value) => createMemoryRecord(value, at, 0.72, interactionId));
  structured.preferences = pickSentences(transcript, [
    "prefers",
    "likes",
    "loves",
    "enjoys",
    "hates",
  ]).map((value) => createMemoryRecord(value, at, 0.75, interactionId));

  const followUpBase = [
    ...structured.activeProjects.map((item) => item.value),
    ...structured.goals.map((item) => item.value),
    ...structured.concerns.map((item) => item.value),
  ].slice(0, 4);
  structured.followUpTopics = followUpBase.map((value) =>
    createMemoryRecord(`Circle back on ${value.charAt(0).toLowerCase()}${value.slice(1)}.`, at, 0.78, interactionId),
  );
  structured.suggestedQuestions = followUpBase.map((value) =>
    createMemoryRecord(`What changed around ${value.charAt(0).toLowerCase()}${value.slice(1)} since you last spoke?`, at, 0.76, interactionId),
  );

  return {
    structured,
    matched: matched?.person,
    matchConfidence: matched?.confidence ?? 0.26,
  };
};

export const processCaptureWithMockAI = async (
  input: CaptureInput,
  people: Person[],
): Promise<ProcessedCaptureDraft> => {
  const createdAt = new Date().toISOString();
  const interactionId = createId("interaction");
  const transcript =
    input.rawInput.trim() ||
    (input.mode === "voice"
      ? "Voice note captured. Mock transcription will be replaced once speech-to-text is connected."
      : "No transcript available.");
  const summary = summarize(transcript);
  const { structured, matched, matchConfidence } = buildStructured(
    input,
    people,
    transcript,
    interactionId,
  );
  const changes = createChanges(matched, structured, input.meetingDate);

  return {
    id: createId("draft"),
    createdAt,
    mode: input.mode,
    rawInput: input.rawInput,
    transcript,
    summary,
    meetingDate: input.meetingDate,
    interactionType: input.interactionType,
    audioUrl: input.audioUrl,
    matchedPersonId: matched?.id,
    matchedPersonName:
      matched?.fullName ||
      `${structured.firstName?.value ?? "New"} ${structured.lastName?.value ?? "Person"}`.trim(),
    personStatus: matched ? "existing" : "new",
    matchConfidence,
    structured,
    changes,
    followUpSuggestions: structured.followUpTopics.map((item) => item.value),
    suggestedQuestions: structured.suggestedQuestions.map((item) => item.value),
  };
};

export const draftToInteraction = (draft: ProcessedCaptureDraft): Interaction => ({
  id: createId("interaction"),
  date: draft.meetingDate,
  type: draft.interactionType,
  rawNote: draft.rawInput || draft.transcript,
  transcript: draft.transcript,
  summary: draft.summary,
  audioUrl: draft.audioUrl,
  sourceType: draft.mode,
  voiceNoteRequested: draft.mode === "voice",
  extractedMemory: draft.structured
    ? {
        ...defaultMemoryExtraction(),
        activeProjects: draft.structured.activeProjects.map((item) => item.value),
        goals: draft.structured.goals.map((item) => item.value),
        personalDetails: draft.structured.personalDetails.map((item) => item.value),
        preferences: draft.structured.preferences.map((item) => item.value),
        lifeUpdates: draft.structured.importantDates.map((item) => item.value),
        challenges: draft.structured.concerns.map((item) => item.value),
        followUpTopics: draft.structured.followUpTopics.map((item) => item.value),
        suggestedQuestions: draft.structured.suggestedQuestions.map((item) => item.value),
      }
    : defaultMemoryExtraction(),
  structured: draft.structured,
  whatChanged: draft.changes,
});

export const draftToNewPerson = (draft: ProcessedCaptureDraft) => {
  const interaction = draftToInteraction(draft);
  return createPersonFromInteraction({
    firstName: draft.structured.firstName?.value || "New",
    lastName: draft.structured.lastName?.value || "Contact",
    company: draft.structured.company?.value || "Independent",
    role: draft.structured.role?.value || "Relationship",
    whereWeMet: draft.structured.whereWeMet?.value || "Unknown",
    notes: draft.summary,
    interaction,
    changes: draft.changes,
    structured: draft.structured,
  });
};
