import {
  ChangeRecord,
  ConfidenceField,
  Interaction,
  MemoryExtraction,
  MemoryRecord,
  Person,
  RelationshipType,
  StructuredCaptureData,
} from "@/lib/types";

export const createId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

export const createConfidenceField = (
  value: string,
  updatedAt: string,
  confidence = 0.74,
  sourceInteractionId?: string,
): ConfidenceField => ({
  value,
  confidence,
  updatedAt,
  sourceInteractionId,
});

export const createMemoryRecord = (
  value: string,
  at: string,
  confidence = 0.74,
  sourceInteractionId?: string,
): MemoryRecord => ({
  id: createId("memory"),
  value,
  confidence,
  firstSeenAt: at,
  lastSeenAt: at,
  sourceInteractionId,
});

export const toMemoryRecords = (
  values: string[],
  at: string,
  confidence = 0.74,
  sourceInteractionId?: string,
) => values.map((value) => createMemoryRecord(value, at, confidence, sourceInteractionId));

export const emptyStructuredCapture = (): StructuredCaptureData => ({
  importantDates: [],
  activeProjects: [],
  goals: [],
  concerns: [],
  personalDetails: [],
  preferences: [],
  followUpTopics: [],
  suggestedQuestions: [],
});

export const defaultMemoryExtraction = (): MemoryExtraction => ({
  activeProjects: [],
  goals: [],
  personalDetails: [],
  preferences: [],
  lifeUpdates: [],
  challenges: [],
  followUpTopics: [],
  suggestedQuestions: [],
});

export const uniqueStrings = (values: string[]) =>
  Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));

const mergeRecords = (current: MemoryRecord[], incoming: MemoryRecord[]) => {
  const merged = new Map<string, MemoryRecord>();

  for (const item of [...current, ...incoming]) {
    const key = item.value.toLowerCase();
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, item);
      continue;
    }

    merged.set(key, {
      ...existing,
      confidence: Math.max(existing.confidence, item.confidence),
      lastSeenAt: item.lastSeenAt > existing.lastSeenAt ? item.lastSeenAt : existing.lastSeenAt,
      sourceInteractionId: item.sourceInteractionId ?? existing.sourceInteractionId,
    });
  }

  return Array.from(merged.values());
};

export const deriveMemoriesFromStructured = (
  structured: StructuredCaptureData,
): MemoryExtraction => ({
  activeProjects: structured.activeProjects.map((item) => item.value),
  goals: structured.goals.map((item) => item.value),
  personalDetails: structured.personalDetails.map((item) => item.value),
  preferences: structured.preferences.map((item) => item.value),
  lifeUpdates: structured.importantDates.map((item) => item.value),
  challenges: structured.concerns.map((item) => item.value),
  followUpTopics: structured.followUpTopics.map((item) => item.value),
  suggestedQuestions: structured.suggestedQuestions.map((item) => item.value),
});

export const inferRelationshipType = (role: string): RelationshipType => {
  const lowered = role.toLowerCase();
  if (lowered.includes("partner") || lowered.includes("investor")) return "Investor";
  if (lowered.includes("founder") || lowered.includes("ceo")) return "Founder";
  if (lowered.includes("coach") || lowered.includes("advisor")) return "Advisor";
  if (lowered.includes("recruit") || lowered.includes("people")) return "Candidate";
  if (lowered.includes("customer") || lowered.includes("revenue")) return "Customer";
  if (lowered.includes("engineer")) return "Friend";
  return "Peer";
};

export const createPersonFromInteraction = (
  options: {
    firstName: string;
    lastName: string;
    company: string;
    role: string;
    whereWeMet: string;
    notes: string;
    nextFollowUpDate?: string;
    interaction: Interaction;
    changes: ChangeRecord[];
    structured: StructuredCaptureData;
  },
): Person => {
  const fullName = `${options.firstName} ${options.lastName}`.trim();
  const now = options.interaction.date;
  const memories = deriveMemoriesFromStructured(options.structured);

  return {
    id: createId("person"),
    firstName: options.firstName,
    lastName: options.lastName,
    fullName,
    company: options.company,
    role: options.role,
    whereWeMet: options.whereWeMet,
    relationshipType: inferRelationshipType(options.role),
    tags: uniqueStrings([
      options.company,
      options.role,
      ...memories.activeProjects,
      ...memories.preferences,
    ]).slice(0, 6),
    notes: options.notes,
    lastInteractionDate: now,
    nextFollowUpDate: options.nextFollowUpDate,
    createdAt: now,
    updatedAt: now,
    memories,
    interactions: [options.interaction],
    stableFacts: mergeRecords(
      [],
      [
        ...options.structured.personalDetails,
        ...options.structured.preferences,
      ],
    ),
    evolvingContext: mergeRecords(
      [],
      [
        ...options.structured.activeProjects,
        ...options.structured.goals,
        ...options.structured.concerns,
      ],
    ),
    latestConcerns: options.structured.concerns,
    activeProjectsDetailed: options.structured.activeProjects,
    importantPersonalDetails: options.structured.personalDetails,
    preferencesDetailed: options.structured.preferences,
    importantDates: options.structured.importantDates,
    followUpSuggestions: options.structured.followUpTopics,
    suggestedQuestionsDetailed: options.structured.suggestedQuestions,
    changeHistory: options.changes,
  };
};

export const applyInteractionToPerson = (
  person: Person,
  interaction: Interaction,
  structured: StructuredCaptureData,
  changes: ChangeRecord[],
): Person => {
  const memories = deriveMemoriesFromStructured(structured);

  return {
    ...person,
    company: structured.company?.value || person.company,
    role: structured.role?.value || person.role,
    whereWeMet: structured.whereWeMet?.value || person.whereWeMet,
    lastInteractionDate: interaction.date,
    updatedAt: interaction.date,
    tags: uniqueStrings([
      ...person.tags,
      structured.company?.value || "",
      structured.role?.value || "",
      ...memories.activeProjects,
      ...memories.preferences,
    ]).slice(0, 8),
    memories: {
      activeProjects: uniqueStrings([...person.memories.activeProjects, ...memories.activeProjects]),
      goals: uniqueStrings([...person.memories.goals, ...memories.goals]),
      personalDetails: uniqueStrings([...person.memories.personalDetails, ...memories.personalDetails]),
      preferences: uniqueStrings([...person.memories.preferences, ...memories.preferences]),
      lifeUpdates: uniqueStrings([...person.memories.lifeUpdates, ...memories.lifeUpdates]),
      challenges: uniqueStrings([...person.memories.challenges, ...memories.challenges]),
      followUpTopics: uniqueStrings([...person.memories.followUpTopics, ...memories.followUpTopics]),
      suggestedQuestions: uniqueStrings([
        ...person.memories.suggestedQuestions,
        ...memories.suggestedQuestions,
      ]),
    },
    interactions: [interaction, ...person.interactions].sort((a, b) => (a.date < b.date ? 1 : -1)),
    stableFacts: mergeRecords(person.stableFacts, [
      ...structured.personalDetails,
      ...structured.preferences,
    ]),
    evolvingContext: mergeRecords(person.evolvingContext, [
      ...structured.activeProjects,
      ...structured.goals,
      ...structured.concerns,
      ...structured.importantDates,
    ]),
    latestConcerns: mergeRecords(person.latestConcerns, structured.concerns).slice(-6),
    activeProjectsDetailed: mergeRecords(person.activeProjectsDetailed, structured.activeProjects),
    importantPersonalDetails: mergeRecords(person.importantPersonalDetails, structured.personalDetails),
    preferencesDetailed: mergeRecords(person.preferencesDetailed, structured.preferences),
    importantDates: mergeRecords(person.importantDates, structured.importantDates),
    followUpSuggestions: mergeRecords(person.followUpSuggestions, structured.followUpTopics),
    suggestedQuestionsDetailed: mergeRecords(
      person.suggestedQuestionsDetailed,
      structured.suggestedQuestions,
    ),
    changeHistory: [...changes, ...person.changeHistory].slice(0, 24),
  };
};
