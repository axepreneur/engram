import { emptyMemory } from "@/lib/memory";
import { MemoryExtraction } from "@/lib/types";

const keywordBuckets: Array<{
  bucket: keyof MemoryExtraction;
  keywords: string[];
}> = [
  {
    bucket: "activeProjects",
    keywords: [
      "building",
      "launch",
      "product",
      "project",
      "raising",
      "fundraise",
      "pilot",
      "hiring",
      "rollout",
    ],
  },
  {
    bucket: "goals",
    keywords: ["goal", "wants", "hopes", "aims", "target", "trying to"],
  },
  {
    bucket: "personalDetails",
    keywords: [
      "wife",
      "husband",
      "partner",
      "daughter",
      "son",
      "lives",
      "moved",
      "married",
      "dog",
      "cat",
    ],
  },
  {
    bucket: "preferences",
    keywords: ["prefers", "likes", "favorite", "enjoys", "loves", "hates"],
  },
  {
    bucket: "lifeUpdates",
    keywords: ["moving", "moved", "promoted", "new role", "baby", "engaged"],
  },
  {
    bucket: "challenges",
    keywords: ["struggling", "challenge", "problem", "stuck", "worried", "hard"],
  },
];

const splitSentences = (rawNote: string) =>
  rawNote
    .split(/[\n.!?]+/)
    .map((segment) => segment.trim())
    .filter(Boolean);

const sentenceToQuestion = (sentence: string) => {
  const trimmed = sentence.replace(/^(he|she|they)\s+/i, "").trim();
  return `Ask for an update on ${trimmed.charAt(0).toLowerCase()}${trimmed.slice(1)}.`;
};

const normalizeSentence = (sentence: string) =>
  sentence.replace(/\s+/g, " ").replace(/^\-\s*/, "").trim();

const matchFragments = (rawNote: string, patterns: RegExp[]) =>
  patterns
    .flatMap((pattern) => Array.from(rawNote.matchAll(pattern)).map((match) => match[1]?.trim()))
    .filter(Boolean) as string[];

export const mockExtractMemory = (rawNote: string): MemoryExtraction => {
  const memory = emptyMemory();
  const sentences = splitSentences(rawNote).map(normalizeSentence);

  for (const sentence of sentences) {
    const lowered = sentence.toLowerCase();
    for (const bucket of keywordBuckets) {
      if (bucket.keywords.some((keyword) => lowered.includes(keyword))) {
        memory[bucket.bucket].push(sentence);
      }
    }
  }

  memory.activeProjects.push(
    ...matchFragments(rawNote, [
      /\b(?:raising|launching|building|hiring|rolling out|designing|prototyping)\s+([^.!?\n]+)/gi,
      /\bneeds?\s+([^.!?\n]+)/gi,
    ]),
  );
  memory.goals.push(
    ...matchFragments(rawNote, [
      /\b(?:wants to|trying to|hopes to|aims to)\s+([^.!?\n]+)/gi,
    ]),
  );
  memory.personalDetails.push(
    ...matchFragments(rawNote, [
      /\b(?:partner|husband|wife|daughter|son)\s+([^.!?\n]+)/gi,
      /\bnamed\s+([A-Z][a-z]+)\b/g,
    ]),
  );
  memory.preferences.push(
    ...matchFragments(rawNote, [
      /\b(?:prefers|likes|loves|enjoys|hates)\s+([^.!?\n]+)/gi,
    ]),
  );
  memory.lifeUpdates.push(
    ...matchFragments(rawNote, [
      /\b(?:moving to|moved to|relocate to|started a role in|expecting)\s+([^.!?\n]+)/gi,
    ]),
  );
  memory.challenges.push(
    ...matchFragments(rawNote, [
      /\b(?:worried|concerned|struggling|stuck)\s+([^.!?\n]+)/gi,
    ]),
  );

  const inferredFollowUps = [
    ...memory.activeProjects.slice(0, 2),
    ...memory.goals.slice(0, 1),
    ...memory.challenges.slice(0, 1),
  ].map((item) => `Circle back on ${item.charAt(0).toLowerCase()}${item.slice(1)}.`);

  memory.followUpTopics.push(...inferredFollowUps);
  memory.suggestedQuestions.push(
    ...memory.activeProjects.slice(0, 2).map(sentenceToQuestion),
    ...memory.personalDetails
      .slice(0, 1)
      .map((detail) => `How is ${detail.charAt(0).toLowerCase()}${detail.slice(1)} going?`),
  );

  if (!memory.followUpTopics.length && sentences[0]) {
    memory.followUpTopics.push(`Reconnect about ${sentences[0].toLowerCase()}.`);
  }

  if (!memory.suggestedQuestions.length && sentences[0]) {
    memory.suggestedQuestions.push(
      `What has changed since you last talked about ${sentences[0].toLowerCase()}?`,
    );
  }

  return {
    activeProjects: Array.from(new Set(memory.activeProjects.map(normalizeSentence))),
    goals: Array.from(new Set(memory.goals.map(normalizeSentence))),
    personalDetails: Array.from(new Set(memory.personalDetails.map(normalizeSentence))),
    preferences: Array.from(new Set(memory.preferences.map(normalizeSentence))),
    lifeUpdates: Array.from(new Set(memory.lifeUpdates.map(normalizeSentence))),
    challenges: Array.from(new Set(memory.challenges.map(normalizeSentence))),
    followUpTopics: Array.from(new Set(memory.followUpTopics.map(normalizeSentence))),
    suggestedQuestions: Array.from(new Set(memory.suggestedQuestions.map(normalizeSentence))),
  };
};
