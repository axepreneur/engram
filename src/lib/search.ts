import { Person } from "@/lib/types";

type SearchField = {
  label: string;
  value: string;
};

export type SearchHit = {
  person: Person;
  score: number;
  matchedFields: SearchField[];
};

const searchableStrings = (person: Person): SearchField[] => [
  { label: "Name", value: person.fullName },
  { label: "Company", value: person.company },
  { label: "Role", value: person.role },
  { label: "Met at", value: person.whereWeMet },
  { label: "Relationship", value: person.relationshipType },
  { label: "Notes", value: person.notes },
  ...person.tags.map((value) => ({ label: "Tag", value })),
  ...person.memories.activeProjects.map((value) => ({ label: "Project", value })),
  ...person.memories.goals.map((value) => ({ label: "Goal", value })),
  ...person.memories.personalDetails.map((value) => ({ label: "Personal", value })),
  ...person.memories.preferences.map((value) => ({ label: "Preference", value })),
  ...person.memories.lifeUpdates.map((value) => ({ label: "Life update", value })),
  ...person.memories.challenges.map((value) => ({ label: "Challenge", value })),
  ...person.memories.followUpTopics.map((value) => ({ label: "Follow-up", value })),
  ...person.memories.suggestedQuestions.map((value) => ({ label: "Question", value })),
  ...person.changeHistory.map((change) => ({ label: "Change", value: change.summary })),
  ...person.activeProjectsDetailed.map((value) => ({ label: "Project", value: value.value })),
  ...person.importantPersonalDetails.map((value) => ({ label: "Personal", value: value.value })),
  ...person.latestConcerns.map((value) => ({ label: "Concern", value: value.value })),
  ...person.interactions.map((interaction) => ({ label: "Interaction", value: interaction.rawNote })),
];

const scoreField = (normalizedQuery: string, fieldValue: string) => {
  const lowered = fieldValue.toLowerCase();
  if (lowered === normalizedQuery) return 10;
  if (lowered.startsWith(normalizedQuery)) return 7;
  if (lowered.includes(normalizedQuery)) return 5;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length && tokens.every((token) => lowered.includes(token))) {
    return 2;
  }

  return 0;
};

export const searchPeople = (people: Person[], query: string) => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return [] satisfies SearchHit[];
  }

  return people
    .map((person) => {
      const matches = searchableStrings(person)
        .map((field) => ({
          ...field,
          score: scoreField(normalizedQuery, field.value),
        }))
        .filter((field) => field.score > 0)
        .sort((a, b) => b.score - a.score);

      const score = matches.reduce((total, match) => total + match.score, 0);

      return {
        person,
        score,
        matchedFields: matches.slice(0, 3).map(({ label, value }) => ({ label, value })),
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 24);
};
