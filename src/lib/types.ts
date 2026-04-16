export const interactionTypes = [
  "coffee",
  "call",
  "dinner",
  "event",
  "meeting",
  "text",
] as const;

export type InteractionType = (typeof interactionTypes)[number];

export type CaptureMode = "voice" | "written";

export type MemoryBucket =
  | "activeProjects"
  | "goals"
  | "personalDetails"
  | "preferences"
  | "lifeUpdates"
  | "challenges"
  | "followUpTopics"
  | "suggestedQuestions";

export type MemoryExtraction = Record<MemoryBucket, string[]>;

export type RelationshipType =
  | "Founder"
  | "Investor"
  | "Candidate"
  | "Peer"
  | "Customer"
  | "Advisor"
  | "Friend";

export type ConfidenceField = {
  value: string;
  confidence: number;
  updatedAt: string;
  sourceInteractionId?: string;
};

export type MemoryRecord = {
  id: string;
  value: string;
  confidence: number;
  firstSeenAt: string;
  lastSeenAt: string;
  sourceInteractionId?: string;
};

export type ChangeRecord = {
  id: string;
  category:
    | "identity"
    | "company"
    | "role"
    | "whereWeMet"
    | "importantDates"
    | "activeProjects"
    | "goals"
    | "concerns"
    | "personalDetails"
    | "preferences";
  title: string;
  summary: string;
  previousValue?: string;
  nextValue: string;
  detectedAt: string;
  confidence: number;
  interactionId?: string;
};

export type StructuredCaptureData = {
  firstName?: ConfidenceField;
  lastName?: ConfidenceField;
  company?: ConfidenceField;
  role?: ConfidenceField;
  whereWeMet?: ConfidenceField;
  importantDates: MemoryRecord[];
  activeProjects: MemoryRecord[];
  goals: MemoryRecord[];
  concerns: MemoryRecord[];
  personalDetails: MemoryRecord[];
  preferences: MemoryRecord[];
  followUpTopics: MemoryRecord[];
  suggestedQuestions: MemoryRecord[];
};

export type Interaction = {
  id: string;
  date: string;
  type: InteractionType;
  rawNote: string;
  voiceNoteRequested?: boolean;
  sourceType?: CaptureMode;
  transcript?: string;
  summary?: string;
  audioUrl?: string;
  extractedMemory: MemoryExtraction;
  structured?: StructuredCaptureData;
  whatChanged?: ChangeRecord[];
};

export type Person = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  company: string;
  role: string;
  whereWeMet: string;
  relationshipType: RelationshipType;
  tags: string[];
  notes: string;
  lastInteractionDate: string;
  nextFollowUpDate?: string;
  createdAt: string;
  updatedAt: string;
  memories: MemoryExtraction;
  interactions: Interaction[];
  stableFacts: MemoryRecord[];
  evolvingContext: MemoryRecord[];
  latestConcerns: MemoryRecord[];
  activeProjectsDetailed: MemoryRecord[];
  importantPersonalDetails: MemoryRecord[];
  preferencesDetailed: MemoryRecord[];
  importantDates: MemoryRecord[];
  followUpSuggestions: MemoryRecord[];
  suggestedQuestionsDetailed: MemoryRecord[];
  changeHistory: ChangeRecord[];
};

export type ProcessedCaptureDraft = {
  id: string;
  createdAt: string;
  mode: CaptureMode;
  rawInput: string;
  transcript: string;
  summary: string;
  meetingDate: string;
  interactionType: InteractionType;
  audioUrl?: string;
  matchedPersonId?: string;
  matchedPersonName: string;
  personStatus: "existing" | "new";
  matchConfidence: number;
  structured: StructuredCaptureData;
  changes: ChangeRecord[];
  followUpSuggestions: string[];
  suggestedQuestions: string[];
};

export type NewPersonInput = Omit<
  Person,
  | "id"
  | "firstName"
  | "lastName"
  | "createdAt"
  | "updatedAt"
  | "memories"
  | "interactions"
  | "lastInteractionDate"
  | "stableFacts"
  | "evolvingContext"
  | "latestConcerns"
  | "activeProjectsDetailed"
  | "importantPersonalDetails"
  | "preferencesDetailed"
  | "importantDates"
  | "followUpSuggestions"
  | "suggestedQuestionsDetailed"
  | "changeHistory"
> & {
  initialNote?: string;
};

export type PersonUpdateInput = Partial<
  Omit<
    Person,
    | "id"
    | "firstName"
    | "lastName"
    | "createdAt"
    | "updatedAt"
    | "memories"
    | "interactions"
    | "stableFacts"
    | "evolvingContext"
    | "latestConcerns"
    | "activeProjectsDetailed"
    | "importantPersonalDetails"
    | "preferencesDetailed"
    | "importantDates"
    | "followUpSuggestions"
    | "suggestedQuestionsDetailed"
    | "changeHistory"
  >
>;

export type NewInteractionInput = {
  personId: string;
  date: string;
  type: InteractionType;
  rawNote: string;
  voiceNoteRequested?: boolean;
};

export type CaptureInput = {
  mode: CaptureMode;
  rawInput: string;
  meetingDate: string;
  interactionType: InteractionType;
  audioUrl?: string;
};
