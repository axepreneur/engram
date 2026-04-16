"use client";

import { createContext, startTransition, useContext, useEffect, useMemo, useReducer, useState } from "react";
import {
  draftToInteraction,
  draftToNewPerson,
  processCaptureWithMockAI,
} from "@/lib/ai/mock-engram-pipeline";
import { applyInteractionToPerson } from "@/lib/engram";
import { seededPeople } from "@/lib/seed-data";
import {
  CaptureInput,
  Interaction,
  NewInteractionInput,
  NewPersonInput,
  Person,
  PersonUpdateInput,
  ProcessedCaptureDraft,
} from "@/lib/types";

type State = {
  people: Person[];
  captureDraft?: ProcessedCaptureDraft;
};

type Action =
  | { type: "hydrate"; payload: Person[] }
  | { type: "person/create"; payload: Person }
  | { type: "person/update"; payload: { id: string; updates: PersonUpdateInput } }
  | { type: "person/delete"; payload: { id: string } }
  | { type: "interaction/add"; payload: { personId: string; interaction: Interaction; draft: ProcessedCaptureDraft } }
  | { type: "capture/draft"; payload?: ProcessedCaptureDraft };

type RelMemoryContextValue = {
  people: Person[];
  hydrated: boolean;
  captureDraft?: ProcessedCaptureDraft;
  createPerson: (input: NewPersonInput) => Promise<Person>;
  updatePerson: (id: string, updates: PersonUpdateInput) => void;
  deletePerson: (id: string) => void;
  addInteraction: (input: NewInteractionInput) => Promise<void>;
  processCapture: (input: CaptureInput) => Promise<ProcessedCaptureDraft>;
  clearCaptureDraft: () => void;
  saveCaptureDraft: () => Promise<Person | undefined>;
  getPersonById: (id: string) => Person | undefined;
};

const STORAGE_KEY = "engram.people.v2";
const RelMemoryContext = createContext<RelMemoryContextValue | null>(null);
const createId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "hydrate":
      return { ...state, people: action.payload };
    case "person/create":
      return { ...state, people: [action.payload, ...state.people] };
    case "person/update":
      return {
        ...state,
        people: state.people.map((person) =>
          person.id === action.payload.id
            ? { ...person, ...action.payload.updates }
            : person,
        ),
      };
    case "person/delete":
      return {
        ...state,
        people: state.people.filter((person) => person.id !== action.payload.id),
      };
    case "interaction/add":
      return {
        people: state.people.map((person) => {
          if (person.id !== action.payload.personId) return person;

          return applyInteractionToPerson(
            person,
            action.payload.interaction,
            action.payload.draft.structured,
            action.payload.draft.changes,
          );
        }),
        captureDraft: undefined,
      };
    case "capture/draft":
      return { ...state, captureDraft: action.payload };
    default:
      return state;
  }
};

export function RelMemoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, { people: seededPeople });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let frame = 0;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      dispatch({ type: "hydrate", payload: JSON.parse(stored) as Person[] });
    }
    frame = window.requestAnimationFrame(() => setHydrated(true));

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.people));
  }, [hydrated, state.people]);

  const value = useMemo<RelMemoryContextValue>(
    () => ({
      people: state.people,
      hydrated,
      captureDraft: state.captureDraft,
      createPerson: async (input) => {
        const fullName = input.fullName.trim();
        const [firstName, ...rest] = fullName.split(" ");
        const lastName = rest.join(" ");
        const person: Person = {
          id: createId("person"),
          firstName: firstName || "New",
          lastName,
          fullName,
          company: input.company,
          role: input.role,
          whereWeMet: input.whereWeMet,
          relationshipType: input.relationshipType,
          tags: input.tags,
          notes: input.notes,
          lastInteractionDate: new Date().toISOString().slice(0, 10),
          nextFollowUpDate: input.nextFollowUpDate,
          createdAt: new Date().toISOString().slice(0, 10),
          updatedAt: new Date().toISOString().slice(0, 10),
          memories: {
            activeProjects: [],
            goals: [],
            personalDetails: [],
            preferences: [],
            lifeUpdates: [],
            challenges: [],
            followUpTopics: [],
            suggestedQuestions: [],
          },
          interactions: [],
          stableFacts: [],
          evolvingContext: [],
          latestConcerns: [],
          activeProjectsDetailed: [],
          importantPersonalDetails: [],
          preferencesDetailed: [],
          importantDates: [],
          followUpSuggestions: [],
          suggestedQuestionsDetailed: [],
          changeHistory: [],
        };

        startTransition(() => {
          dispatch({ type: "person/create", payload: person });
        });
        return person;
      },
      updatePerson: (id, updates) =>
        dispatch({ type: "person/update", payload: { id, updates } }),
      deletePerson: (id) =>
        dispatch({ type: "person/delete", payload: { id } }),
      addInteraction: async (input) => {
        const draft = await processCaptureWithMockAI(
          {
            mode: input.voiceNoteRequested ? "voice" : "written",
            rawInput: input.rawNote,
            meetingDate: input.date,
            interactionType: input.type,
          },
          state.people,
        );
        draft.matchedPersonId = input.personId;
        draft.matchedPersonName = state.people.find((person) => person.id === input.personId)?.fullName ?? draft.matchedPersonName;
        draft.personStatus = "existing";
        startTransition(() => {
          dispatch({
            type: "interaction/add",
            payload: {
              personId: input.personId,
              interaction: draftToInteraction(draft),
              draft,
            },
          });
        });
      },
      processCapture: async (input) => {
        const draft = await processCaptureWithMockAI(input, state.people);
        startTransition(() => {
          dispatch({ type: "capture/draft", payload: draft });
        });
        return draft;
      },
      clearCaptureDraft: () => {
        dispatch({ type: "capture/draft", payload: undefined });
      },
      saveCaptureDraft: async () => {
        const draft = state.captureDraft;
        if (!draft) return undefined;

        if (draft.matchedPersonId) {
          const interaction = draftToInteraction(draft);
          startTransition(() => {
            dispatch({
              type: "interaction/add",
              payload: {
                personId: draft.matchedPersonId as string,
                interaction,
                draft,
              },
            });
          });
          return state.people.find((person) => person.id === draft.matchedPersonId);
        }

        const person = draftToNewPerson(draft);
        startTransition(() => {
          dispatch({ type: "person/create", payload: person });
          dispatch({ type: "capture/draft", payload: undefined });
        });
        return person;
      },
      getPersonById: (id) => state.people.find((person) => person.id === id),
    }),
    [hydrated, state.captureDraft, state.people],
  );

  return (
    <RelMemoryContext.Provider value={value}>
      {children}
    </RelMemoryContext.Provider>
  );
}

export const useRelMemory = () => {
  const context = useContext(RelMemoryContext);
  if (!context) {
    throw new Error("useRelMemory must be used within RelMemoryProvider");
  }
  return context;
};
