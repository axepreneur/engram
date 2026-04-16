import { mockExtractMemory } from "@/lib/ai/mock-extractor";
import { createMemoryRecord, defaultMemoryExtraction } from "@/lib/engram";
import { Person } from "@/lib/types";

const interaction = (
  id: string,
  date: string,
  type: Person["interactions"][number]["type"],
  rawNote: string,
  voiceNoteRequested = false,
) => ({
  id,
  date,
  type,
  rawNote,
  voiceNoteRequested,
  sourceType: voiceNoteRequested ? ("voice" as const) : ("written" as const),
  transcript: rawNote,
  summary: rawNote.split(". ").slice(0, 2).join(". "),
  extractedMemory: mockExtractMemory(rawNote),
});

const buildPerson = (
  base: Omit<
    Person,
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
    | "updatedAt"
  >,
  interactionList: Person["interactions"],
): Person => ({
  ...base,
  interactions: interactionList.sort((a, b) => (a.date < b.date ? 1 : -1)),
  updatedAt: base.lastInteractionDate,
  memories: interactionList.reduce((acc, item) => ({
    activeProjects: Array.from(new Set([...acc.activeProjects, ...item.extractedMemory.activeProjects])),
    goals: Array.from(new Set([...acc.goals, ...item.extractedMemory.goals])),
    personalDetails: Array.from(new Set([...acc.personalDetails, ...item.extractedMemory.personalDetails])),
    preferences: Array.from(new Set([...acc.preferences, ...item.extractedMemory.preferences])),
    lifeUpdates: Array.from(new Set([...acc.lifeUpdates, ...item.extractedMemory.lifeUpdates])),
    challenges: Array.from(new Set([...acc.challenges, ...item.extractedMemory.challenges])),
    followUpTopics: Array.from(new Set([...acc.followUpTopics, ...item.extractedMemory.followUpTopics])),
    suggestedQuestions: Array.from(new Set([...acc.suggestedQuestions, ...item.extractedMemory.suggestedQuestions])),
  }), defaultMemoryExtraction()),
  stableFacts: interactionList.flatMap((item) => [
    ...item.extractedMemory.personalDetails.map((value) => createMemoryRecord(value, item.date, 0.72, item.id)),
    ...item.extractedMemory.preferences.map((value) => createMemoryRecord(value, item.date, 0.75, item.id)),
  ]),
  evolvingContext: interactionList.flatMap((item) => [
    ...item.extractedMemory.activeProjects.map((value) => createMemoryRecord(value, item.date, 0.8, item.id)),
    ...item.extractedMemory.goals.map((value) => createMemoryRecord(value, item.date, 0.76, item.id)),
    ...item.extractedMemory.challenges.map((value) => createMemoryRecord(value, item.date, 0.78, item.id)),
  ]),
  latestConcerns: interactionList.flatMap((item) =>
    item.extractedMemory.challenges.map((value) => createMemoryRecord(value, item.date, 0.78, item.id)),
  ),
  activeProjectsDetailed: interactionList.flatMap((item) =>
    item.extractedMemory.activeProjects.map((value) => createMemoryRecord(value, item.date, 0.8, item.id)),
  ),
  importantPersonalDetails: interactionList.flatMap((item) =>
    item.extractedMemory.personalDetails.map((value) => createMemoryRecord(value, item.date, 0.72, item.id)),
  ),
  preferencesDetailed: interactionList.flatMap((item) =>
    item.extractedMemory.preferences.map((value) => createMemoryRecord(value, item.date, 0.75, item.id)),
  ),
  importantDates: interactionList.flatMap((item) =>
    item.extractedMemory.lifeUpdates.map((value) => createMemoryRecord(value, item.date, 0.7, item.id)),
  ),
  followUpSuggestions: interactionList.flatMap((item) =>
    item.extractedMemory.followUpTopics.map((value) => createMemoryRecord(value, item.date, 0.76, item.id)),
  ),
  suggestedQuestionsDetailed: interactionList.flatMap((item) =>
    item.extractedMemory.suggestedQuestions.map((value) => createMemoryRecord(value, item.date, 0.75, item.id)),
  ),
  changeHistory: interactionList.flatMap((item) =>
    item.extractedMemory.activeProjects.slice(0, 1).map((value) => ({
      id: `change-${item.id}-${value.slice(0, 10)}`,
      category: "activeProjects" as const,
      title: "New active project",
      summary: `Captured new active context: ${value}.`,
      nextValue: value,
      detectedAt: item.date,
      confidence: 0.72,
      interactionId: item.id,
    })),
  ),
});

export const seededPeople: Person[] = [
  buildPerson(
    {
      id: "person-amina-rahal",
      firstName: "Amina",
      lastName: "Rahal",
      fullName: "Amina Rahal",
      company: "Lattice Bridge",
      role: "Founder & CEO",
      whereWeMet: "SaaStr Annual founder dinner",
      relationshipType: "Founder",
      tags: ["AI", "B2B SaaS", "Hiring", "Fundraising"],
      notes:
        "Warm, strategic, appreciates concise follow-up and thoughtful intros.",
      lastInteractionDate: "2026-04-02",
      nextFollowUpDate: "2026-04-16",
      createdAt: "2026-01-10",
    },
    [
      interaction(
        "i-amina-1",
        "2026-04-02",
        "coffee",
        "Amina is raising a seed extension and wants 3 customer design partners in healthcare. She moved to Madrid for six months and misses the SF founder community. Prefers short voice notes over long emails.",
      ),
      interaction(
        "i-amina-2",
        "2026-02-18",
        "call",
        "She is hiring a founding product designer and worried the sales cycle is too long. Loves boutique hotels and wants an intro to someone selling into clinics.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-daniel-kim",
      firstName: "Daniel",
      lastName: "Kim",
      fullName: "Daniel Kim",
      company: "Northstar Ventures",
      role: "Partner",
      whereWeMet: "Warm intro from Maya",
      relationshipType: "Investor",
      tags: ["Fintech", "AI", "Portfolio help"],
      notes: "Sharp pattern matcher. Responds well to crisp updates and numbers.",
      lastInteractionDate: "2026-03-29",
      nextFollowUpDate: "2026-04-22",
      createdAt: "2025-11-03",
    },
    [
      interaction(
        "i-daniel-1",
        "2026-03-29",
        "meeting",
        "Daniel is curious about vertical AI and wants to see stronger retention. He mentioned one portfolio founder is moving to New York and needs a senior GTM lead. He likes practical founder updates every month.",
      ),
      interaction(
        "i-daniel-2",
        "2026-01-11",
        "dinner",
        "He is training for a half marathon and loves Japanese listening bars. Asked thoughtful questions about moat and implementation risk.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-sofia-martinez",
      firstName: "Sofia",
      lastName: "Martinez",
      fullName: "Sofia Martinez",
      company: "Helio Health",
      role: "VP People",
      whereWeMet: "Talent summit panel",
      relationshipType: "Candidate",
      tags: ["People Ops", "Leadership", "Recruiting"],
      notes: "Excellent operator, values mission clarity and calm communication.",
      lastInteractionDate: "2026-04-08",
      nextFollowUpDate: "2026-04-14",
      createdAt: "2026-02-04",
    },
    [
      interaction(
        "i-sofia-1",
        "2026-04-08",
        "call",
        "Sofia is exploring VP talent roles but wants a team with high trust. Her husband just started a role in Austin so she is considering a move. She prefers honest conversations over polished recruiting pitches.",
      ),
      interaction(
        "i-sofia-2",
        "2026-02-20",
        "event",
        "She cares deeply about manager coaching and is building a leadership offsite for 80 people. Loves long walks and quiet coffee shops for first meetings.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-marcus-cole",
      firstName: "Marcus",
      lastName: "Cole",
      fullName: "Marcus Cole",
      company: "Arcwell",
      role: "Chief Revenue Officer",
      whereWeMet: "Customer advisory breakfast",
      relationshipType: "Customer",
      tags: ["Sales", "Enterprise", "Healthtech"],
      notes: "Direct, busy, appreciates strong prep and concrete next steps.",
      lastInteractionDate: "2026-03-21",
      nextFollowUpDate: "2026-04-12",
      createdAt: "2025-10-15",
    },
    [
      interaction(
        "i-marcus-1",
        "2026-03-21",
        "meeting",
        "Marcus is rolling out the product to 120 reps and needs cleaner onboarding. He is worried adoption will slip if managers are not trained. He mentioned his daughter chose a university in Chicago.",
      ),
      interaction(
        "i-marcus-2",
        "2025-12-09",
        "text",
        "He prefers afternoon calls and short recap docs. Open to speaking at a customer roundtable if the audience is senior enough.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-priya-shah",
      firstName: "Priya",
      lastName: "Shah",
      fullName: "Priya Shah",
      company: "Independent",
      role: "Executive Coach",
      whereWeMet: "Friends of Figma dinner",
      relationshipType: "Advisor",
      tags: ["Coaching", "Leadership", "Wellbeing"],
      notes: "Grounded and perceptive. Usually surfaces the emotional layer others skip.",
      lastInteractionDate: "2026-04-04",
      nextFollowUpDate: "2026-04-20",
      createdAt: "2026-01-22",
    },
    [
      interaction(
        "i-priya-1",
        "2026-04-04",
        "coffee",
        "Priya is designing a retreat for first-time founders. She moved back to Lisbon and misses in-person salons. Loves thoughtful book recommendations and jasmine tea.",
      ),
      interaction(
        "i-priya-2",
        "2026-02-01",
        "call",
        "She is trying to build a lighter travel schedule because constant flights were exhausting. Suggested asking people what they are quietly carrying right now.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-noah-bennett",
      firstName: "Noah",
      lastName: "Bennett",
      fullName: "Noah Bennett",
      company: "Terra Ledger",
      role: "Head of Partnerships",
      whereWeMet: "Climate tech mixer",
      relationshipType: "Peer",
      tags: ["Climate", "Partnerships", "Enterprise"],
      notes: "Connector mindset. Great memory for people, values reciprocity.",
      lastInteractionDate: "2026-03-10",
      nextFollowUpDate: "2026-04-18",
      createdAt: "2025-09-29",
    },
    [
      interaction(
        "i-noah-1",
        "2026-03-10",
        "event",
        "Noah is building a channel strategy with two utilities and wants a sharper story for buyers. He and his partner are expecting a baby in July. Loves mountain towns and weekend trail runs.",
      ),
      interaction(
        "i-noah-2",
        "2025-11-19",
        "call",
        "He is looking for intros to AI infrastructure founders because he thinks climate software will converge with automation. Prefers text for quick coordination.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-elena-petrova",
      firstName: "Elena",
      lastName: "Petrova",
      fullName: "Elena Petrova",
      company: "Cinder Labs",
      role: "Staff Engineer",
      whereWeMet: "Developer tools meetup",
      relationshipType: "Friend",
      tags: ["Engineering", "DevTools", "AI"],
      notes: "Curious, dry humor, loves technical depth without buzzwords.",
      lastInteractionDate: "2026-04-01",
      nextFollowUpDate: "2026-04-25",
      createdAt: "2025-12-18",
    },
    [
      interaction(
        "i-elena-1",
        "2026-04-01",
        "dinner",
        "Elena is prototyping an AI debugger for distributed systems. She recently adopted a rescue dog named Pixel and is figuring out a better remote work rhythm. Prefers dark chocolate and red-eye flights are a hard no.",
      ),
      interaction(
        "i-elena-2",
        "2026-01-06",
        "meeting",
        "She wants to mentor more women in infrastructure and asked for a list of strong communities in London. Mentioned she might relocate there later this year.",
      ),
    ],
  ),
  buildPerson(
    {
      id: "person-julian-foster",
      firstName: "Julian",
      lastName: "Foster",
      fullName: "Julian Foster",
      company: "Riverbank Capital",
      role: "Angel Investor",
      whereWeMet: "Private breakfast roundtable",
      relationshipType: "Investor",
      tags: ["Consumer", "Brand", "Angels"],
      notes: "Low-ego and relationship-driven. Cares about founder resilience.",
      lastInteractionDate: "2026-03-14",
      nextFollowUpDate: "2026-04-13",
      createdAt: "2025-08-06",
    },
    [
      interaction(
        "i-julian-1",
        "2026-03-14",
        "coffee",
        "Julian is excited about premium consumer AI but skeptical of shallow engagement. He mentioned moving his family to Miami next winter. Loves architecture, especially restored modernist homes.",
      ),
      interaction(
        "i-julian-2",
        "2025-10-28",
        "call",
        "He is trying to spend more time with founders before investing and asked for a candid view on resilience. Prefers in-person over Zoom whenever possible.",
      ),
    ],
  ),
];
