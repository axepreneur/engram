import { Person } from "@/lib/types";
import { daysBetween } from "@/lib/utils";

export const getUpcomingFollowUps = (people: Person[]) =>
  people
    .filter((person) => person.nextFollowUpDate)
    .sort((a, b) =>
      (a.nextFollowUpDate ?? "") > (b.nextFollowUpDate ?? "") ? 1 : -1,
    );

export const getRecentlyAdded = (people: Person[]) =>
  [...people].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

export const getStalePeople = (people: Person[]) =>
  [...people].sort((a, b) => (a.lastInteractionDate > b.lastInteractionDate ? 1 : -1));

export const getSuggestedReconnects = (people: Person[]) =>
  people.filter((person) => daysBetween(person.lastInteractionDate) <= -21);

export const getRecentInteractions = (people: Person[]) =>
  people
    .flatMap((person) =>
      person.interactions.map((interaction) => ({
        person,
        interaction,
      })),
    )
    .sort((a, b) => (a.interaction.date < b.interaction.date ? 1 : -1));

