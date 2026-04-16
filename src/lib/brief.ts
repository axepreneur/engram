import { Person } from "@/lib/types";

const firstItems = (items: string[], count: number, fallback: string) =>
  items.length ? items.slice(0, count) : [fallback];

export const buildBrief = (person: Person) => {
  const latestInteraction = person.interactions[0];
  const priorities = [
    ...person.memories.activeProjects,
    ...person.memories.goals,
    ...person.memories.challenges,
    ...person.memories.lifeUpdates,
  ];

  const remember = [
    ...person.memories.personalDetails,
    ...person.memories.preferences,
  ];

  return {
    latestInteraction,
    priorities: firstItems(
      priorities,
      6,
      "No major open priorities captured yet. A short check-in note would sharpen the brief.",
    ),
    remember: firstItems(
      remember,
      6,
      "No personal details saved yet. Capture one human detail after the next meeting.",
    ),
    openLoops: firstItems(
      person.memories.followUpTopics,
      5,
      "Reconnect around what changed since your last conversation.",
    ),
    questions: firstItems(
      person.memories.suggestedQuestions,
      5,
      "What feels most important for them right now?",
    ),
  };
};

