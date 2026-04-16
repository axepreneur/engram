import { MemoryExtraction } from "@/lib/types";

export const emptyMemory = (): MemoryExtraction => ({
  activeProjects: [],
  goals: [],
  personalDetails: [],
  preferences: [],
  lifeUpdates: [],
  challenges: [],
  followUpTopics: [],
  suggestedQuestions: [],
});

const unique = (items: string[]) =>
  Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));

export const mergeMemory = (
  current: MemoryExtraction,
  incoming: MemoryExtraction,
): MemoryExtraction => ({
  activeProjects: unique([
    ...current.activeProjects,
    ...incoming.activeProjects,
  ]),
  goals: unique([...current.goals, ...incoming.goals]),
  personalDetails: unique([
    ...current.personalDetails,
    ...incoming.personalDetails,
  ]),
  preferences: unique([...current.preferences, ...incoming.preferences]),
  lifeUpdates: unique([...current.lifeUpdates, ...incoming.lifeUpdates]),
  challenges: unique([...current.challenges, ...incoming.challenges]),
  followUpTopics: unique([
    ...current.followUpTopics,
    ...incoming.followUpTopics,
  ]),
  suggestedQuestions: unique([
    ...current.suggestedQuestions,
    ...incoming.suggestedQuestions,
  ]),
});

export const memoryLabels: Record<keyof MemoryExtraction, string> = {
  activeProjects: "Active Projects",
  goals: "Goals",
  personalDetails: "Personal Details",
  preferences: "Preferences",
  lifeUpdates: "Life Updates",
  challenges: "Challenges",
  followUpTopics: "Suggested Follow-Up Topics",
  suggestedQuestions: "Suggested Questions",
};
